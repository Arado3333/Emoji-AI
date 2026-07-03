import { net } from "./network.js";
import { handleSubmit } from "./functions.js";

document.querySelector("#input").addEventListener("submit", handleSubmit);

document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
        const query = document.querySelector("#query");
        query.value = chip.dataset.text;
        query.focus();
    });
});

document.querySelector("#app").innerHTML = brain.utilities.toSVG(net);
