const COMP1_STORAGE_KEY = "mcqQuestionsComputer1";
const COMP1_PREP_JS = "computer-preparation1.js";

// Test page controls
const questionNumber = document.querySelector(".question-number");
const questionText = document.querySelector(".mcq-card h2");
const optionsContainer = document.querySelector(".options");

const feedback = document.querySelector(".feedback");
const feedbackTitle = feedback.querySelector("strong");
const feedbackText = feedback.querySelector("p");

const nextButton = document.querySelector(".next-button");

const progressCount = document.querySelector(
    ".progress-top span:first-child"
);

const progressText = document.querySelector(
    ".progress-top span:last-child"
);

const progressFill = document.querySelector(".progress-fill");

let testQuestions = [];
let userAnswers = [];
let currentQuestion = 0;
let score = 0;
let answered = false;

async function fetchComp1PrepQuestions() {
    const res = await fetch(COMP1_PREP_JS);
    if (!res.ok) return [];

    const code = await res.text();
    const match = code.match(/(?:const|let|var)\s+questions\s*=\s*(\[[\s\S]*?\n\]);/);
    if (!match || !match[1]) return [];

    return Function(`"use strict"; return (${match[1]});`)();
}

async function initComputerTest1() {
    questionText.textContent = "Loading questions...";

    let questions = [];
    try {
        questions = JSON.parse(localStorage.getItem(COMP1_STORAGE_KEY) || "[]");
    } catch (_) {
        questions = [];
    }

    if (!Array.isArray(questions) || questions.length === 0) {
        try {
            questions = await fetchComp1PrepQuestions();
            if (Array.isArray(questions) && questions.length > 0) {
                localStorage.setItem(COMP1_STORAGE_KEY, JSON.stringify(questions));
            }
        } catch (err) {
            console.warn("Computer Chapter 1 prep questions load error:", err);
        }
    }

    // Select 15 random questions from the 120 preparation questions
    testQuestions = (Array.isArray(questions) ? [...questions] : [])
        .sort(() => Math.random() - 0.5)
        .slice(0, 15);

    userAnswers.length = 0;
    userAnswers.push(...new Array(testQuestions.length).fill(null));

    if (testQuestions.length === 0) {
        questionText.textContent = "No questions found! Please visit the Computer Chapter 1 preparation page first.";
        optionsContainer.innerHTML = "";
        nextButton.style.display = "none";
        return;
    }

    loadQuestion();
}

// Load question
function loadQuestion() {

    const question = testQuestions[currentQuestion];

    answered = userAnswers[currentQuestion] !== null;


    questionNumber.textContent =
        `QUESTION ${String(currentQuestion + 1).padStart(2, "0")}`;


    questionText.textContent = question.question;


    optionsContainer.innerHTML = "";


    question.options.forEach((option, index) => {

        const button = document.createElement("button");

        button.className = "option";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${option}`;


        button.addEventListener("click", () => {

            if (answered) return;

            checkAnswer(index);

        });


        optionsContainer.appendChild(button);

    });


    feedback.style.display = "none";

    feedbackTitle.textContent = "";
    feedbackText.textContent = "";


    if (answered) {

        showPreviousAnswer();

    }


    updateProgress();


    if (currentQuestion === testQuestions.length - 1) {

        nextButton.textContent = "Finish Test →";

    } else {

        nextButton.textContent = "Next →";

    }

}


// Check answer
function checkAnswer(selectedIndex) {

    const question = testQuestions[currentQuestion];

    const correctAnswer = Number(question.answer);

    answered = true;

    userAnswers[currentQuestion] = selectedIndex;


    const optionButtons =
        optionsContainer.querySelectorAll(".option");


    optionButtons.forEach(button => {

        button.disabled = true;

    });


    if (selectedIndex === correctAnswer) {

        score++;

        feedbackTitle.textContent = "Correct!";

        feedbackText.textContent =
            "Your answer is correct.";

    } else {

        feedbackTitle.textContent = "Wrong!";

        feedbackText.textContent =
            `Correct answer: ${String.fromCharCode(65 + correctAnswer)}. ${question.options[correctAnswer]}`;

    }


    feedback.style.display = "block";


    optionButtons[selectedIndex].classList.add(
        selectedIndex === correctAnswer
            ? "correct"
            : "wrong"
    );


    optionButtons[correctAnswer].classList.add("correct");

}


// Show previously answered question
function showPreviousAnswer() {

    const question = testQuestions[currentQuestion];

    const correctAnswer = Number(question.answer);

    const selectedIndex = userAnswers[currentQuestion];


    const optionButtons =
        optionsContainer.querySelectorAll(".option");


    optionButtons.forEach(button => {

        button.disabled = true;

    });


    if (selectedIndex === correctAnswer) {

        feedbackTitle.textContent = "Correct!";

        feedbackText.textContent =
            "Your answer is correct.";

        optionButtons[selectedIndex].classList.add("correct");

    } else {

        feedbackTitle.textContent = "Wrong!";

        feedbackText.textContent =
            `Correct answer: ${String.fromCharCode(65 + correctAnswer)}. ${question.options[correctAnswer]}`;

        optionButtons[selectedIndex].classList.add("wrong");

        optionButtons[correctAnswer].classList.add("correct");

    }


    feedback.style.display = "block";

}


// Progress
function updateProgress() {

    const completed =
        userAnswers.filter(answer => answer !== null).length;


    const percentage =
        Math.round((completed / testQuestions.length) * 100);


    progressCount.textContent =
        `Question ${currentQuestion + 1} of ${testQuestions.length}`;


    progressText.textContent =
        `${percentage}% Complete`;


    progressFill.style.width =
        `${percentage}%`;

}


// Next button
nextButton.addEventListener("click", () => {

    if (!answered) {

        return;

    }


    if (currentQuestion === testQuestions.length - 1) {

        showResult();

        return;

    }


    currentQuestion++;

    loadQuestion();

});


// Final result
function showResult() {

    const percentage =
        Math.round((score / testQuestions.length) * 100);


    questionNumber.textContent = "TEST COMPLETED";


    questionText.textContent =
        "Test Complete!";


    optionsContainer.innerHTML = "";


    feedback.style.display = "block";


    feedbackTitle.textContent =
        `Your Score: ${score} / ${testQuestions.length}`;


    feedbackText.innerHTML =
        `You answered ${score} questions correctly out of ${testQuestions.length}.<br><br>
        Percentage: ${percentage}%`;


    nextButton.style.display = "none";


    progressCount.textContent =
        `Completed ${testQuestions.length} of ${testQuestions.length}`;


    progressText.textContent =
        "100% Complete";


    progressFill.style.width =
        "100%";

}


// Start test
initComputerTest1();