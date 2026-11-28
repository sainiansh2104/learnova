# Learnova -- A Smart Online Learning and Course Enrollment Platform

Learnova is a web-based learning and course enrollment platform that
brings course discovery, student enrollment, learning resources,
quizzes, and AI-powered assistance together in one place.

**Live website:** https://learnova-mu-three.vercel.app

------------------------------------------------------------------------

## Features

### Student features

-   Browse and explore available courses.
-   Search for courses and submit enrollment details.
-   Register and log in to a student account.
-   Access the **My Learning** dashboard.
-   View course-wise notes and available PDF resources.
-   Attempt multiple-choice quizzes and view results.
-   Save quiz history and learning information when logged in.
-   Ask questions through the Learnova AI chatbot.

### Admin features

-   Admin authentication.
-   View student enrollment records.
-   Search and filter student records.
-   Edit and delete student records.
-   Manage administrator access.

### AI assistance

Learnova integrates the Gemini API through the backend to provide
chatbot responses.

## Available Courses

1.  Web Development
2.  Python Programming
3.  Data Science
4.  UI/UX Design
5.  Digital Marketing

## Technology Stack

  Area                     Technologies
  ------------------------ ---------------------------------
  Frontend                 HTML5, CSS3, JavaScript
  Backend                  Node.js, Express.js
  Database                 MongoDB Atlas
  Authentication           JSON Web Tokens (JWT), bcryptjs
  AI integration           Google Gemini API
  PDF resource hosting     Cloudinary
  Source code management   GitHub
  Deployment               Vercel

## Project Structure

``` text
learnova/
├── public/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   ├── admin.html
│   ├── admin.css
│   ├── admin.js
│   └── setup-owner.html
├── routes/
│   └── adminAuth.js
├── .gitignore
├── package.json
├── package-lock.json
├── server.js
├── seedLearningContent.js
└── vercel.json
```

The `.env` file and `node_modules/` directory should not be committed to
the repository.

## Run Locally

### 1. Clone the repository

``` bash
git clone https://github.com/sainiansh2104/learnova.git
cd learnova
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

``` env
MONGODB_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=your_gemini_model
JWT_SECRET=your_long_random_secret
OWNER_SETUP_KEY=your_owner_setup_secret
```

Replace the example values with your own credentials. Never commit
`.env` or publish API keys and secrets.

### 4. Start the application

``` bash
npm start
```

Open `http://localhost:3000` in your browser.

For development with Node.js watch mode:

``` bash
npm run dev
```

## Database Setup

Learnova uses MongoDB Atlas. Set your MongoDB connection string in
`MONGODB_URI`.

The application uses these collections:

  Collection          Purpose
  ------------------- ---------------------------------
  `admins`            Administrator accounts
  `enrollments`       Course enrollment records
  `studentAccounts`   Student account information
  `courseNotes`       Course notes and resource links
  `quizzes`           Quiz questions and answers
  `studentProgress`   Student course progress
  `quizResults`       Saved quiz results

### Seed initial learning content

The repository includes `seedLearningContent.js` for inserting initial
course notes and quizzes.

After configuring `MONGODB_URI`, run:

``` bash
node seedLearningContent.js
```

The script uses upserts to avoid duplicating its initial records when
run again.

## Deployment

Learnova is deployed on Vercel.

1.  Push the project to the GitHub repository.
2.  Connect the repository to a Vercel project.
3.  Add the required environment variables in **Vercel → Project
    Settings → Environment Variables**.
4.  Deploy the project.
5.  Verify the live website and its backend functionality.

Configure environment variables in Vercel; do not upload the local
`.env` file to GitHub.

**Live deployment:** https://learnova-mu-three.vercel.app

## Security Notes

-   Keep `.env` out of version control.
-   Never expose Gemini API keys, MongoDB credentials, JWT secrets, or
    owner setup keys in frontend code.
-   Use strong, unique secret values.
-   Restrict database network access and permissions appropriately for
    production.
-   Use HTTPS for deployed access.

## Project Team

**Project:** Learnova -- A Smart Online Learning and Course Enrollment
Platform\
**Department:** Computer Science and Engineering\
**University:** JECRC University, Jaipur, Rajasthan

-   Person 1: \[Name\] -- \[Roll Number\]
-   Person 2: \[Name\] -- \[Roll Number\]
-   Person 3: \[Name\] -- \[Roll Number\]
-   Person 4: \[Name\] -- \[Roll Number\]

**Project Guide:** \[Guide Name\]

## Future Scope

Possible future enhancements include:

-   Adding more courses and detailed learning material.
-   Expanding quiz question banks.
-   Improving student progress tracking.
-   Adding video-based lessons.
-   Providing course completion certificates.
-   Introducing enhanced learning analytics and AI assistance.

## Acknowledgements

This project was developed as an academic project. AI-assisted
development tools were used during development, and the project was
integrated, tested, and deployed by the team.

------------------------------------------------------------------------

**Learnova -- Learn. Explore. Grow.**
