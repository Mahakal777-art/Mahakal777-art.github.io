import { readSaved, saveData } from "./storage.js";

const checklist = document.querySelector("#checklist");
if (checklist) {
  const boxes = [...checklist.querySelectorAll("[data-check]")];
  const saved = readSaved("checklist");
  boxes.forEach((box) => { box.checked = saved[box.dataset.check] === true; });
  const status = document.querySelector("#checklist-status");
  const update = () => {
    const state = Object.fromEntries(boxes.map((box) => [box.dataset.check, box.checked]));
    const complete = boxes.filter((box) => box.checked).length;
    document.querySelector("#checklist-progress").value = complete;
    document.querySelector("#checklist-count").textContent = `${complete}/7 complete`;
    status.textContent = saveData("checklist", state) ? "Checklist saved in this browser." : "Browser storage is unavailable; ticks may not be saved.";
  };
  boxes.forEach((box) => box.addEventListener("change", update));
  update();
}
