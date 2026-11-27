require("dotenv").config();

const { MongoClient } = require("mongodb");

const client = new MongoClient(process.env.MONGODB_URI);

const learningContent = [
    {
        course: "Web Development",
        notes: [
            {
                title: "Introduction to Web Development",
                description: "Learn the fundamentals of how websites work.",
                content: `
WEB DEVELOPMENT - BEGINNER NOTES

1. What is Web Development?
Web development is the process of creating and maintaining websites and web applications.

2. Frontend Development
Frontend is the part of a website users can see and interact with.

Main technologies:
- HTML: Defines the structure of a webpage.
- CSS: Controls the appearance and layout.
- JavaScript: Adds interactivity and dynamic behaviour.

3. Backend Development
Backend handles server-side operations such as authentication, database operations and business logic.

Popular backend technologies:
- Node.js
- Python
- PHP
- Java

4. Database
A database stores website information such as user accounts, products and course details.

Examples:
- MongoDB
- MySQL
- PostgreSQL

5. How a Website Works
Browser -> HTTP Request -> Server -> Database (if needed) -> Server Response -> Browser.

6. Important Terms
- Client: The user's browser or application.
- Server: Processes requests.
- API: Allows different software applications to communicate.
- Hosting: Makes a website accessible online.

SUMMARY:
HTML builds structure, CSS provides design, JavaScript adds behaviour, and backend technologies manage server-side operations.
                `
            }
        ],
        quiz: {
            title: "Web Development Basics Quiz",
            description: "Test your understanding of basic web development.",
            questions: [
                {
                    question: "Which language defines the structure of a webpage?",
                    options: [
                        { value: "a", label: "CSS" },
                        { value: "b", label: "HTML" },
                        { value: "c", label: "JavaScript" },
                        { value: "d", label: "Python" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "Which technology is used to style webpages?",
                    options: [
                        { value: "a", label: "HTML" },
                        { value: "b", label: "SQL" },
                        { value: "c", label: "CSS" },
                        { value: "d", label: "Node.js" }
                    ],
                    correctAnswer: "c"
                },
                {
                    question: "What is the purpose of JavaScript?",
                    options: [
                        { value: "a", label: "Adding interactivity" },
                        { value: "b", label: "Storing files only" },
                        { value: "c", label: "Creating databases" },
                        { value: "d", label: "Designing hardware" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "Which of these is a database?",
                    options: [
                        { value: "a", label: "HTML" },
                        { value: "b", label: "CSS" },
                        { value: "c", label: "MongoDB" },
                        { value: "d", label: "JavaScript" }
                    ],
                    correctAnswer: "c"
                },
                {
                    question: "What does an API allow?",
                    options: [
                        { value: "a", label: "Communication between applications" },
                        { value: "b", label: "Only image editing" },
                        { value: "c", label: "Computer shutdown" },
                        { value: "d", label: "Hardware replacement" }
                    ],
                    correctAnswer: "a"
                }
            ]
        }
    },

    {
        course: "Python Programming",
        notes: [
            {
                title: "Python Programming Fundamentals",
                description: "Understand Python syntax and basic programming concepts.",
                content: `
PYTHON PROGRAMMING - BEGINNER NOTES

1. Introduction
Python is a high-level, interpreted programming language known for its simple syntax and readability.

2. Variables
Variables are used to store data.

Example:
name = "Ansh"
age = 21

3. Data Types
Common Python data types:
- int: Integer values
- float: Decimal values
- str: Text
- bool: True or False
- list: Ordered collection
- tuple: Immutable collection
- dict: Key-value pairs
- set: Unique elements

4. Operators
- Arithmetic: +, -, *, /, %
- Comparison: ==, !=, >, <
- Logical: and, or, not

5. Conditional Statements
if, elif and else are used for decision-making.

Example:
age = 18

if age >= 18:
    print("Adult")
else:
    print("Minor")

6. Loops
for and while loops execute a block of code repeatedly.

7. Functions
Functions are reusable blocks of code.

Example:
def greet():
    print("Hello!")

8. Lists
Lists store multiple elements and are mutable.

Example:
numbers = [10, 20, 30]

SUMMARY:
Python is useful for web development, automation, data analysis, artificial intelligence and many other applications.
                `
            }
        ],
        quiz: {
            title: "Python Fundamentals Quiz",
            description: "Test your knowledge of Python programming.",
            questions: [
                {
                    question: "Which keyword is used to define a function?",
                    options: [
                        { value: "a", label: "function" },
                        { value: "b", label: "def" },
                        { value: "c", label: "define" },
                        { value: "d", label: "fun" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "Which data type stores True or False?",
                    options: [
                        { value: "a", label: "int" },
                        { value: "b", label: "str" },
                        { value: "c", label: "bool" },
                        { value: "d", label: "float" }
                    ],
                    correctAnswer: "c"
                },
                {
                    question: "Which symbol is used for comments in Python?",
                    options: [
                        { value: "a", label: "//" },
                        { value: "b", label: "#" },
                        { value: "c", label: "/*" },
                        { value: "d", label: "<!--" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "Which collection is mutable?",
                    options: [
                        { value: "a", label: "Tuple" },
                        { value: "b", label: "String" },
                        { value: "c", label: "List" },
                        { value: "d", label: "Integer" }
                    ],
                    correctAnswer: "c"
                },
                {
                    question: "Which loop is commonly used to iterate over a list?",
                    options: [
                        { value: "a", label: "for" },
                        { value: "b", label: "switch" },
                        { value: "c", label: "case" },
                        { value: "d", label: "goto" }
                    ],
                    correctAnswer: "a"
                }
            ]
        }
    },

    {
        course: "Data Science",
        notes: [
            {
                title: "Introduction to Data Science",
                description: "Learn the basics of data analysis and data science.",
                content: `
DATA SCIENCE - BEGINNER NOTES

1. What is Data Science?
Data Science is the process of extracting useful information and insights from data using statistics, programming and analytical techniques.

2. Types of Data
- Structured data: Organized in rows and columns.
- Unstructured data: Images, videos, audio and documents.
- Semi-structured data: JSON and XML.

3. Data Collection
Data can be collected from:
- Surveys
- Websites
- Sensors
- Databases
- Applications

4. Data Cleaning
Data cleaning involves identifying and correcting:
- Missing values
- Duplicate records
- Incorrect values
- Inconsistent formats

5. Data Analysis
Data analysis helps identify patterns, trends and relationships.

6. Popular Tools
- Python
- R
- Excel
- SQL
- Power BI
- Tableau

7. Data Visualization
Charts and graphs help communicate information.

Examples:
- Bar chart
- Pie chart
- Line graph
- Histogram

8. Machine Learning
Machine learning allows computers to learn patterns from data and make predictions.

SUMMARY:
Data Science combines programming, mathematics and domain knowledge to solve problems using data.
                `
            }
        ],
        quiz: {
            title: "Data Science Basics Quiz",
            description: "Check your understanding of data science.",
            questions: [
                {
                    question: "What is the main purpose of Data Science?",
                    options: [
                        { value: "a", label: "Creating hardware" },
                        { value: "b", label: "Extracting insights from data" },
                        { value: "c", label: "Designing buildings" },
                        { value: "d", label: "Editing videos" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "Which language is widely used in Data Science?",
                    options: [
                        { value: "a", label: "Python" },
                        { value: "b", label: "HTML" },
                        { value: "c", label: "CSS" },
                        { value: "d", label: "XML" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "What is data cleaning?",
                    options: [
                        { value: "a", label: "Deleting all data" },
                        { value: "b", label: "Correcting inaccurate or inconsistent data" },
                        { value: "c", label: "Designing websites" },
                        { value: "d", label: "Creating passwords" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "Which tool is used for data visualization?",
                    options: [
                        { value: "a", label: "Tableau" },
                        { value: "b", label: "Notepad" },
                        { value: "c", label: "Compiler" },
                        { value: "d", label: "Calculator only" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "Which format is semi-structured data?",
                    options: [
                        { value: "a", label: "JSON" },
                        { value: "b", label: "MP3" },
                        { value: "c", label: "JPEG" },
                        { value: "d", label: "MP4" }
                    ],
                    correctAnswer: "a"
                }
            ]
        }
    },

    {
        course: "UI/UX Design",
        notes: [
            {
                title: "Introduction to UI/UX Design",
                description: "Understand user interface and user experience design.",
                content: `
UI/UX DESIGN - BEGINNER NOTES

1. What is UI Design?
UI stands for User Interface. It focuses on the visual appearance and interactive elements of a digital product.

Examples:
- Buttons
- Icons
- Menus
- Colours
- Typography

2. What is UX Design?
UX stands for User Experience. It focuses on how users interact with a product and how easy and satisfying that experience is.

3. Difference Between UI and UX
UI focuses on appearance.
UX focuses on usability and overall experience.

4. Design Principles
- Simplicity
- Consistency
- Accessibility
- Visual hierarchy
- Feedback
- Readability

5. Wireframes
A wireframe is a basic layout or blueprint of a webpage or application.

6. Prototypes
A prototype is an interactive model used to test a design before development.

7. Popular Tools
- Figma
- Adobe XD
- Sketch

8. User Research
User research helps designers understand user needs, problems and expectations.

SUMMARY:
Good UI makes a product visually clear, while good UX makes it easy and enjoyable to use.
                `
            }
        ],
        quiz: {
            title: "UI/UX Design Basics Quiz",
            description: "Test your understanding of UI and UX concepts.",
            questions: [
                {
                    question: "What does UI stand for?",
                    options: [
                        { value: "a", label: "User Interaction" },
                        { value: "b", label: "User Interface" },
                        { value: "c", label: "Universal Internet" },
                        { value: "d", label: "User Information" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "What is the main focus of UX design?",
                    options: [
                        { value: "a", label: "User experience and usability" },
                        { value: "b", label: "Only colours" },
                        { value: "c", label: "Computer hardware" },
                        { value: "d", label: "Database storage" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "Which tool is commonly used for UI/UX design?",
                    options: [
                        { value: "a", label: "MongoDB" },
                        { value: "b", label: "Figma" },
                        { value: "c", label: "Node.js" },
                        { value: "d", label: "MySQL" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "What is a wireframe?",
                    options: [
                        { value: "a", label: "A database" },
                        { value: "b", label: "A website hosting service" },
                        { value: "c", label: "A basic layout or blueprint" },
                        { value: "d", label: "A programming language" }
                    ],
                    correctAnswer: "c"
                },
                {
                    question: "Which principle helps make a design easy to understand?",
                    options: [
                        { value: "a", label: "Complexity" },
                        { value: "b", label: "Inconsistency" },
                        { value: "c", label: "Simplicity" },
                        { value: "d", label: "Confusion" }
                    ],
                    correctAnswer: "c"
                }
            ]
        }
    },

    {
        course: "Digital Marketing",
        notes: [
            {
                title: "Introduction to Digital Marketing",
                description: "Learn the basics of online marketing and promotion.",
                content: `
DIGITAL MARKETING - BEGINNER NOTES

1. What is Digital Marketing?
Digital marketing is the promotion of products and services using digital channels such as websites, search engines, email and social media.

2. Search Engine Optimization (SEO)
SEO improves a website's visibility in organic search engine results.

3. Search Engine Marketing (SEM)
SEM uses paid advertising to increase visibility on search engines.

4. Social Media Marketing
It involves promoting products through platforms such as Instagram, Facebook and LinkedIn.

5. Email Marketing
Email marketing uses emails to communicate with customers and promote products or services.

6. Content Marketing
Content marketing attracts audiences through useful content such as:
- Blogs
- Videos
- Infographics
- Guides

7. Pay-Per-Click (PPC)
PPC is an advertising model where advertisers pay when someone clicks their advertisement.

8. Analytics
Analytics helps marketers measure campaign performance.

Important metrics:
- Click-through rate (CTR)
- Conversion rate
- Reach
- Impressions
- Engagement

SUMMARY:
Digital marketing helps businesses reach their target audience, build brand awareness and generate customers through online channels.
                `
            }
        ],
        quiz: {
            title: "Digital Marketing Basics Quiz",
            description: "Test your knowledge of digital marketing.",
            questions: [
                {
                    question: "What does SEO stand for?",
                    options: [
                        { value: "a", label: "Search Engine Optimization" },
                        { value: "b", label: "Social Email Operation" },
                        { value: "c", label: "Search Entry Option" },
                        { value: "d", label: "System Engine Output" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "Which is an example of social media marketing?",
                    options: [
                        { value: "a", label: "Promoting products on Instagram" },
                        { value: "b", label: "Writing machine code" },
                        { value: "c", label: "Repairing computers" },
                        { value: "d", label: "Installing an operating system" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "What is email marketing used for?",
                    options: [
                        { value: "a", label: "Database backup only" },
                        { value: "b", label: "Communicating with and promoting to customers" },
                        { value: "c", label: "Creating hardware" },
                        { value: "d", label: "Designing processors" }
                    ],
                    correctAnswer: "b"
                },
                {
                    question: "What does PPC mean?",
                    options: [
                        { value: "a", label: "Pay Per Click" },
                        { value: "b", label: "Public Product Code" },
                        { value: "c", label: "Personal Page Content" },
                        { value: "d", label: "Paid Product Creation" }
                    ],
                    correctAnswer: "a"
                },
                {
                    question: "Which metric measures the percentage of users who complete a desired action?",
                    options: [
                        { value: "a", label: "Impressions" },
                        { value: "b", label: "Reach" },
                        { value: "c", label: "Conversion rate" },
                        { value: "d", label: "Page size" }
                    ],
                    correctAnswer: "c"
                }
            ]
        }
    }
];

async function seedLearningContent() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing from your .env file.");
        }

        await client.connect();

        const db = client.db("learnova");

        const notesCollection = db.collection("courseNotes");
        const quizzesCollection = db.collection("quizzes");

        let notesAdded = 0;
        let quizzesAdded = 0;

        for (const item of learningContent) {

            // Insert notes without creating duplicates.
            for (const note of item.notes) {
                const result = await notesCollection.updateOne(
                    {
                        course: item.course,
                        title: note.title
                    },
                    {
                        $setOnInsert: {
                            course: item.course,
                            title: note.title,
                            description: note.description,
                            content: note.content.trim(),
                            createdAt: new Date()
                        }
                    },
                    { upsert: true }
                );

                if (result.upsertedCount > 0) {
                    notesAdded++;
                }
            }

            // Insert quiz without creating duplicates.
            const quizResult = await quizzesCollection.updateOne(
                {
                    course: item.course,
                    title: item.quiz.title
                },
                {
                    $setOnInsert: {
                        course: item.course,
                        title: item.quiz.title,
                        description: item.quiz.description,
                        questions: item.quiz.questions,
                        createdAt: new Date()
                    }
                },
                { upsert: true }
            );

            if (quizResult.upsertedCount > 0) {
                quizzesAdded++;
            }
        }

        console.log("--------------------------------");
        console.log("LEARNOVA CONTENT SETUP COMPLETE");
        console.log("--------------------------------");
        console.log("New notes added:", notesAdded);
        console.log("New quizzes added:", quizzesAdded);
        console.log("Courses processed:", learningContent.length);
        console.log("--------------------------------");

    } catch (error) {
        console.error("Error adding learning content:", error);
    } finally {
        await client.close();
    }
}

seedLearningContent();