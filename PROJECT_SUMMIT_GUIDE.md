# BharatGuide AI — Project Summit Submission Pack

## Project overview
BharatGuide AI is an educational and public-information assistant designed to help students understand information from uploaded PDF documents. It combines a web interface, user sign-in, document upload, retrieval-augmented generation (RAG), and source-aware answers.

## Problem statement
Important information is often spread across long PDFs, notices, guidelines, and study material. Students may struggle to find the exact passage and understand it quickly.

## Proposed solution
BharatGuide AI lets a signed-in user upload a PDF and ask questions in Hindi or English. The backend searches the user's indexed documents and generates an answer grounded in retrieved passages. When a source citation is returned, the interface displays it with the answer.

## Current technical architecture
- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express
- Authentication: name/password sign-in with server-side sessions
- Database: PostgreSQL
- RAG retrieval and answer generation: OpenAI Responses API with File Search and per-user vector stores
- Hosting: Render (frontend static site and backend web service)
- Repository: https://github.com/r9779403-lang/bharatguide-ai

## RAG workflow
1. User signs in.
2. User uploads a PDF.
3. Backend validates the upload and stores the file with the document's user-specific vector store.
4. File Search indexes the PDF.
5. User asks a question.
6. Backend searches only the signed-in user's vector store.
7. The AI generates an answer using retrieved PDF content.
8. The frontend displays the answer and any citation information returned by the API.

## Important limitations to disclose
- The current hosted RAG pipeline requires an OpenAI API key and API billing/credits. A ChatGPT Free subscription does not provide API access.
- PDF answers are limited by the quality and content of uploaded documents and the indexing status.
- If the uploaded PDFs do not contain enough evidence, the assistant is instructed to say so rather than invent an answer.
- Do not describe demo catalog entries as verified live government schemes or scholarship data; those sections are illustrative/demo content unless independently connected to official sources.
- Do not claim the system has been load-tested, security-audited, or independently evaluated unless those tests have actually been performed.

## Live demonstration plan (3–4 minutes)
1. Open the deployed website and explain the student problem.
2. Sign in using a demo account created specifically for the presentation. Do not display a real personal password.
3. Open Documents and upload a small, non-sensitive sample PDF that you are allowed to use.
4. Wait until the document status becomes Ready.
5. Ask one question whose answer is clearly present in the PDF.
6. Show the generated answer and its source citation.
7. Ask one question that is not covered by the PDF and show that the assistant reports insufficient document evidence.
8. Explain per-user document isolation and the current API dependency honestly.

## Suggested sample test questions
Choose questions only after checking that the sample PDF contains the answers:
- "Summarize the main topic of this document."
- "List the important dates mentioned in the document."
- "Which eligibility conditions are stated in the document?"
- "Does this document mention [a topic not present in it]?"

## Submission checklist
- [ ] Confirm the frontend deployment is Live.
- [ ] Confirm the backend deployment is Live.
- [ ] Confirm the backend health endpoint responds: https://bharatguide-ai-api.onrender.com/api/health
- [ ] Confirm the required backend environment variables are present.
- [ ] If demonstrating PDF RAG, configure OPENAI_API_KEY privately in Render and confirm API billing/credits and model access.
- [ ] Upload and test a small sample PDF before the presentation.
- [ ] Test one answerable question and one unanswerable question.
- [ ] Use a presentation-only demo account and non-sensitive sample PDF.
- [ ] Keep API keys, passwords, session secrets, and database URLs out of slides, screenshots, and GitHub.

## 60-second project pitch
"BharatGuide AI is a document-grounded assistant for students. Instead of searching through long PDFs manually, a student can upload a document and ask questions in Hindi or English. The system indexes the document, retrieves relevant passages for each question, and generates an answer grounded in those passages. It also provides source information when available and is designed to keep each user's document store separate. The goal is to make educational information easier to find, understand, and verify."

## Future improvements
- Add a configurable alternative model provider with clear free-tier limits.
- Add document deletion from both the database and vector store.
- Improve citation display and add automated RAG evaluation tests.
- Connect official education data sources with update timestamps and provenance.
- Add rate limits, monitoring, backups, and a documented privacy policy before wider public use.
