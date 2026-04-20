# SpecGen

An AI-powered Gherkin scenario generator that transforms plain-English feature descriptions into structured BDD specifications using the Anthropic Claude API.

Built as an exploration of AI-native Quality Engineering workflows — specifically how large language models can accelerate the specification phase of software delivery by generating testable, behavior-focused acceptance criteria before a single line of code is written.


---

## What It Does

Paste in a user story, ticket description, or rough feature idea. SpecGen sends it to Claude with a carefully engineered system prompt and returns fully structured [Gherkin](https://cucumber.io/docs/gherkin/) scenarios covering:

- The **happy path**
- **Edge cases** and boundary conditions
- **Error states** and failure scenarios
- **Assumptions flagged** as comments when input is ambiguous

### Example

**Input:**
```
As a user, I want to reset my password via email so that I can regain access to my account if I forget it.
```

**Output:**
```gherkin
Feature: Password Reset via Email

  Scenario: User successfully resets password with valid email
    Given the user is on the login page
    When the user clicks "Forgot Password"
    And enters a registered email address
    Then a password reset email is sent to that address
    And the user sees a confirmation message

  Scenario: User enters an unregistered email address
    Given the user is on the forgot password page
    When the user enters an email not associated with any account
    Then no email is sent
    And the user sees a generic confirmation message to prevent email enumeration

  Scenario: Password reset link has expired
    Given the user received a password reset email
    When the user clicks the reset link after 24 hours
    Then the user sees an error stating the link has expired
    And is prompted to request a new reset email

  Scenario: User submits reset form with empty email field
    Given the user is on the forgot password page
    When the user submits the form without entering an email
    Then the form displays a validation error
    And no reset email is sent

  Scenario: User attempts to reuse an old password
    Given the user has clicked a valid password reset link
    When the user enters their previous password as the new password
    Then the system rejects the submission
    And displays a message that the new password must differ from the old one
```

---

## Why This Matters

In modern software delivery, ambiguity in requirements is one of the leading causes of rework, bugs, and missed expectations. Practices like **Specification by Example** and **Example Mapping** exist to surface that ambiguity *before* implementation begins — but they're time-consuming and require experienced practitioners.

SpecGen explores a core question in AI-native Quality Engineering:

> Can AI compress the time between "here's a rough idea" and "here's a concrete, testable specification"?

The answer is yes — with the right prompt design and human review in the loop.

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React (Vite) |
| AI Model | Claude claude-sonnet-4-20250514 (Anthropic) |
| API | Anthropic Messages API (`/v1/messages`) |
| Styling | Inline CSS + Google Fonts (Syne, DM Mono) |
| Output Format | Gherkin (Feature / Scenario / Given-When-Then) |

---

## Project Structure

```
specgen/
├── public/
├── src/
│   ├── SpecGen.jsx        # Main app component
│   └── main.jsx           # Entry point
├── .env                   # API key (never commit this)
├── .gitignore
├── package.json
└── README.md
```

---

## Setup & Running Locally

### 1. Clone the repo

```bash
git clone https://github.com/yourusername/specgen.git
cd specgen
```

### 2. Install dependencies

```bash
npm install
```

### 3. Get an Anthropic API key

1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign in and navigate to **API Keys** in the left sidebar
3. Click **Create Key** and copy it immediately (it's only shown once)
4. Add credits to your account under **Billing**

### 4. Configure your environment

Create a `.env` file in the project root:

```
VITE_ANTHROPIC_API_KEY=sk-ant-your-key-here
```

> ⚠️ Never commit your `.env` file. It's already included in `.gitignore`.

### 5. Start the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## How the Prompt Works

The quality of AI-generated specifications depends heavily on prompt engineering. SpecGen uses a structured system prompt that instructs Claude to:

- Output **only valid Gherkin** — no prose, no markdown fences
- Always generate **3–5 scenarios** covering the full behavior surface
- Keep steps **concrete and testable** — avoiding vague language like "the system works correctly"
- Flag **assumptions as Gherkin comments** (`#`) when the input is underspecified
- Use `And` steps naturally to avoid redundant keyword repetition

The system prompt acts as a QA practitioner persona, applying BDD best practices automatically without the user needing to know them.

---

## Prompt Design

```
You are an expert QA engineer and BDD practitioner. Given a feature description
or user story, generate well-structured Gherkin scenarios.

Output ONLY valid Gherkin — no explanation, no markdown fences, no preamble.

Rules:
- Generate 3–5 scenarios: happy path, edge cases, error states
- Keep steps concrete and testable
- Use "And" for multiple steps where appropriate
- Scenario titles should be descriptive and unique
- If input is vague, generate plausible scenarios and flag assumptions with # comments
```

---

## UI Features

- **Split-panel layout** — input on the left, live output on the right
- **Syntax highlighting** — keywords, step types, and comments are color-coded
- **Example prompts** — three pre-loaded feature descriptions to demo instantly
- **Copy to clipboard** — one-click copy of the full Gherkin output
- **Error handling** — clear messaging for API/key configuration issues

---

## Ideas for Extension

This project is intentionally scoped as an MVP. Natural next steps include:

- **Ambiguity linter** — flag underspecified inputs before generation
- **Example Mapping output** — generate rules, examples, and open questions alongside Gherkin
- **Export to `.feature` file** — download scenarios ready for Cucumber or Playwright
- **Scenario editor** — inline editing of generated scenarios before export
- **CI integration** — pipe feature descriptions from tickets directly into the generator via GitHub Actions
- **Semantic diff** — compare two versions of a spec and highlight behavioral changes

---

## License

MIT