import { net } from "./network.js";
import { data, emojiMap } from "./data.js";
import { trainedNet } from "./trainedNetState.js";

const categoryMeta = {
    E1: { emoji: emojiMap.E1, label: "Love", cssVar: "--color-love" },
    E2: { emoji: emojiMap.E2, label: "Happy", cssVar: "--color-happy" },
    E3: { emoji: emojiMap.E3, label: "Party", cssVar: "--color-party" },
    E4: { emoji: emojiMap.E4, label: "Angry", cssVar: "--color-angry" },
    E5: { emoji: emojiMap.E5, label: "Silly", cssVar: "--color-silly" },
};

export function handleSubmit(event) {
    event.preventDefault();

    const form = document.querySelector("#input");
    const query = document.querySelector("#query").value.trim();
    const inputsArr = query.split(". ").map((s) => s.trim()).filter(Boolean);

    if (inputsArr.length === 0) {
        return;
    }

    isStateExist();

    // net.run() is already synchronous/instant — this delay is a deliberate
    // UX choice (a brief "thinking" state), not a real async dependency.
    form.classList.add("is-thinking");
    setTimeout(() => {
        predict(inputsArr);
        form.classList.remove("is-thinking");
    }, 300);
}

export function isStateExist() {
    //pulling trained model from localStorage if exist

    const currentState = JSON.parse(localStorage.getItem("modelState")) || "";
    if (currentState != "") {
        console.log("Found previous training state.");
        net.fromJSON(currentState);
    } else {
        console.log("Loading trained net"); //loads from trainedNetState.js
        net.fromJSON(trainedNet);
    }

}

//Optional for training from scratch or retraining
function train()
{
    console.log("No previous training state. Training");

        //Recommended training session
        net.train(data, {
            iterations: 3000,
            learningRate: 0.001,
            errorThresh: 0.001,
            logPeriod: 100,
            log: (stats) => console.log(stats),
        });
        console.log(`Done training. Running test inputs.`);
}

export function predict(inputsArr) {
    const results = document.querySelector("#results");
    results.innerHTML = ""; // clear previous run instead of accumulating forever

    inputsArr.forEach((input, index) => {
        const token = net.run(input); // Output will be a token like "E1"
        const meta = categoryMeta[token];

        console.log(`Input: "${input}" → Emoji: "${meta ? meta.emoji : "❓"}"`);

        const card = renderResultCard(input, meta, index);
        results.appendChild(card);
    });

    if (!localStorage.getItem('modelState'))
    {
        localStorage.setItem("modelState", JSON.stringify(net.toJSON()));
        console.log("net state saved to localStorage!");
    }
}

function renderResultCard(sentence, meta, index) {
    const card = document.createElement("article");
    card.className = "result-card";
    card.style.setProperty("--card-accent", meta ? `var(${meta.cssVar})` : "var(--color-unknown)");
    card.style.animationDelay = `${index * 80}ms`;

    const emojiEl = document.createElement("span");
    emojiEl.className = "result-card__emoji";
    emojiEl.textContent = meta ? meta.emoji : "❓";

    const textWrap = document.createElement("div");

    const sentenceEl = document.createElement("p");
    sentenceEl.className = "result-card__sentence";
    sentenceEl.textContent = `"${sentence}"`;

    const labelEl = document.createElement("p");
    labelEl.className = "result-card__label";
    labelEl.textContent = meta ? meta.label : "Unrecognized";

    textWrap.append(sentenceEl, labelEl);
    card.append(emojiEl, textWrap);
    return card;
}
