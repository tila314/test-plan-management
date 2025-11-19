import os
import json
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))


def _get_response_text(response) -> str:
    return response.choices[0].message.content.strip()


def suggest_test_steps(document: str) -> list[str]:
    #Prompt improved w/ assistance from ChatGPT
    prompt = f"""
You are an expert QA test engineer.
Given the following document, generate 5–7 clear and actionable test steps.

Return the steps as an UNNUMBERED list, one per line.

Document:
{document}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an expert QA test engineer."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3
        )

        text = _get_response_text(response)
        lines = [line.strip() for line in text.split("\n") if line.strip()]

        #Remove numbering (1. or 1), etc.)
        clean_steps = []
        for line in lines:
            if line and line[0].isdigit():
                line = line.split(maxsplit=1)[-1] if len(line.split(maxsplit=1)) > 1 else line
            clean_steps.append(line)

        return clean_steps[:7]

    except Exception as e:
        return [f"Error generating suggestions: {e}"]


def generate_test_plans_from_document(document: str) -> list[dict]:
    # prompt improved w/ chatgpt
    prompt = f"""
You are an expert QA test engineer.

Based on the document below, generate 2–5 test plans. 
Each test plan must contain:
- "title": A clear descriptive name
- "description": A brief summary of what is being tested
- "test_steps": A list of 5–10 clear, actionable test steps

Document:
{document}

Return ONLY valid JSON with this structure:
{{
  "test_plans": [
    {{
      "title": "...",
      "description": "...",
      "test_steps": ["...", "..."]
    }}
  ]
}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are an expert QA test engineer. Always return valid JSON only, no additional text or markdown formatting."},  # System message improved w/ ChatGPT
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            response_format={"type": "json_object"}
        )

        json_output = _get_response_text(response)
        result = json.loads(json_output)

        return result.get("test_plans", [])

    except Exception as e:
        return [{
            "title": "Error",
            "description": f"Error generating test plans: {e}",
            "test_steps": []
        }]

