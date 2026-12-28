
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai
import os

load_dotenv()

app = Flask(__name__)
CORS(app)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key is missing. Check your .env file.")

client = genai.Client(api_key=api_key)


def ask_gemini(prompt):
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    return response.text


@app.route("/api/ai/breakdown", methods=["POST"])
def breakdown():
    try:
        data = request.get_json()
        assignment = data.get("assignment", "").strip()

        if not assignment:
            return jsonify({"error": "Assignment title is required"}), 400

        prompt = f"""
        You are a student study assistant.
        Break this assignment into 5 to 7 simple,
        manageable steps.

        Assignment: {assignment}

        Return the steps in a clear numbered list.
        """

        answer = ask_gemini(prompt)
        return jsonify({"answer": answer})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/api/ai/prioritize", methods=["POST"])
def prioritize():
    try:
        data = request.get_json()
        tasks = data.get("tasks", [])

        if not tasks:
            return jsonify({"error": "No tasks available"}), 400

        pending_tasks = [
            task for task in tasks if not task.get("completed", False)
        ]

        if not pending_tasks:
            return jsonify({"answer": "All your tasks are completed!"})

        prompt = f"""
        You are an intelligent student task manager.

        Analyze these pending student tasks:
        {pending_tasks}

        Consider deadlines and priority levels.
        Arrange the tasks in the recommended order
        for today.

        Explain briefly why each task has that position.
        """

        answer = ask_gemini(prompt)
        return jsonify({"answer": answer})

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route("/")
def home():
    return jsonify({"message": "Student Task Manager API is running"})


if __name__ == "__main__":
    app.run(debug=True, port=5000)
