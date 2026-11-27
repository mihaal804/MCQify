const MCQ_STORAGE_KEY = "mcqQuestions";
const MCQ_PREP_JS = "preparation1.js";

let testQuestions = [];
let currentQuestion = 0;
let score = 0;
let answered = false;

const questionNumber =
    document.querySelector(".question-number");

const questionText =
    document.querySelector(".mcq-card h2");

const optionsContainer =
    document.querySelector(".options");

const feedback =
    document.querySelector(".feedback");

const nextButton =
    document.querySelector(".next-button");

const progressCount =
    document.querySelector(".progress-top span:first-child");

const progressText =
    document.querySelector(".progress-top span:last-child");

const progressFill =
    document.querySelector(".progress-fill");

async function fetchPrepQuestions() {
    const res = await fetch(MCQ_PREP_JS);
    if (!res.ok) return [];

    const code = await res.text();
    const match = code.match(/(?:const|let|var)\s+questions\s*=\s*(\[[\s\S]*?\n\]);/);
    if (!match || !match[1]) return [];

    return Function(`"use strict"; return (${match[1]});`)();
}

async function initMcqTest() {
    questionText.textContent = "Loading questions...";
    nextButton.style.display = "none";

    let allQuestions = [];
    try {
        allQuestions = JSON.parse(localStorage.getItem(MCQ_STORAGE_KEY) || "[]");
    } catch (_) {
        allQuestions = [];
    }

    if (!Array.isArray(allQuestions) || allQuestions.length === 0) {
        try {
            allQuestions = await fetchPrepQuestions();
            if (Array.isArray(allQuestions) && allQuestions.length > 0) {
                localStorage.setItem(MCQ_STORAGE_KEY, JSON.stringify(allQuestions));
            }
        } catch (err) {
            console.warn("Prep questions load error:", err);
        }
    }

    testQuestions = (Array.isArray(allQuestions) ? [...allQuestions] : [])
        .sort(() => Math.random() - 0.5)
        .slice(0, 15);

    if (testQuestions.length === 0) {
        questionNumber.textContent = "NO QUESTIONS";
        questionText.textContent = "No questions found! Please visit the preparation page first.";
        optionsContainer.innerHTML = "";
        nextButton.style.display = "none";
        return;
    }

    loadQuestion();
}


function loadQuestion() {

    const q = testQuestions[currentQuestion];

    answered = false;

    questionNumber.textContent =
        `QUESTION ${String(currentQuestion + 1).padStart(2, "0")}`;

    questionText.textContent = q.question;

    progressCount.textContent =
        `Question ${currentQuestion + 1} of ${testQuestions.length}`;

    const percentage =
        (currentQuestion / testQuestions.length) * 100;

    progressText.textContent =
        `${Math.round(percentage)}% Complete`;

    progressFill.style.width =
        `${percentage}%`;

    optionsContainer.innerHTML = "";

    feedback.style.display = "none";

    nextButton.style.display = "none";

    q.options.forEach((option, index) => {

        const button =
            document.createElement("button");

        button.className = "option";

        button.textContent =
            `${String.fromCharCode(65 + index)}. ${option}`;

        button.addEventListener("click", () => {
            selectAnswer(index, button);
        });

        optionsContainer.appendChild(button);

    });
}


function selectAnswer(selectedIndex, selectedButton) {

    if (answered) {
        return;
    }

    answered = true;

    const q = testQuestions[currentQuestion];

    const allOptions =
        document.querySelectorAll(".option");

    allOptions.forEach(button => {
        button.disabled = true;
    });


    if (selectedIndex === q.answer) {

        score++;

        selectedButton.style.backgroundColor =
            "#dcfce7";

        selectedButton.style.borderColor =
            "#22c55e";

        feedback.innerHTML = `
            <strong>Correct! ✓</strong>
            <p>${q.explanation}</p>
        `;

    } else {

        selectedButton.style.backgroundColor =
            "#fee2e2";

        selectedButton.style.borderColor =
            "#ef4444";

        allOptions[q.answer].style.backgroundColor =
            "#dcfce7";

        allOptions[q.answer].style.borderColor =
            "#22c55e";

        feedback.innerHTML = `
            <strong>Wrong ✗</strong>
            <p>
                Correct answer:
                ${String.fromCharCode(65 + q.answer)}.
                ${q.options[q.answer]}
            </p>
            <p>${q.explanation}</p>
        `;

    }

    feedback.style.display = "block";

    nextButton.style.display = "block";
}


nextButton.addEventListener("click", () => {

    currentQuestion++;

    if (currentQuestion < testQuestions.length) {

        loadQuestion();

    } else {

        showResult();

    }

});


function showResult() {

    const percentage =
        Math.round((score / testQuestions.length) * 100);

    questionNumber.textContent =
        "TEST COMPLETED";

    questionText.textContent =
        "Test Complete!";

    optionsContainer.innerHTML = "";

    feedback.style.display = "block";

    feedback.innerHTML = `
        <strong>Your Score: ${score}/${testQuestions.length}</strong>
        <p>
            You answered ${score} questions correctly
            out of ${testQuestions.length}.
        </p>
        <p>
            Percentage: ${percentage}%
        </p>
    `;

    nextButton.style.display = "none";

    progressFill.style.width = "100%";

    progressCount.textContent =
        `Completed ${testQuestions.length} of ${testQuestions.length}`;

    progressText.textContent =
        "100% Complete";
}


initMcqTest();