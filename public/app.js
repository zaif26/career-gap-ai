const form = document.getElementById("analyzer-form");

const analyzeBtn = document.getElementById("analyze-btn");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");
const results = document.getElementById("results");

const jdInput = document.getElementById("job-description");
const skillsInput = document.getElementById("skills");

// Character counters

jdInput.addEventListener("input", () => {
  document.getElementById("jd-count").textContent =
    `${jdInput.value.length} / 12000`;
});

skillsInput.addEventListener("input", () => {
  document.getElementById("skills-count").textContent =
    `${skillsInput.value.length} / 4000`;
});

// Safe text element creation

function element(tag, className, text) {
  const node = document.createElement(tag);

  if (className) node.className = className;

  if (text !== undefined) {
    node.textContent = String(text);
  }

  return node;
}

// Empty state

function empty(container, message) {
  container.replaceChildren(element("p", "empty-message", message));
}

// Matching skills

function renderMatching(items) {
  const container = document.getElementById("matching-list");
  container.replaceChildren();

  if (!items.length) {
    return empty(container, "No matching skills identified.");
  }

  items.forEach((item) => {
    const card = element("div", "skill-item");
    const top = element("div", "skill-top");

    top.append(element("strong", "", item.skill));
    top.append(element("span", "tag strong", item.level || "Match"));

    card.append(top);
    card.append(element("p", "", item.evidence));

    container.append(card);
  });
}

// Missing skills

function renderMissing(items) {
  const container = document.getElementById("missing-list");
  container.replaceChildren();

  if (!items.length) {
    return empty(container, "No major skill gaps identified.");
  }

  items.forEach((item) => {
    const card = element("div", "skill-item");
    const top = element("div", "skill-top");

    top.append(element("strong", "", item.skill));

    const importance = String(item.importance || "medium").toLowerCase();
    const allowed = ["high", "medium", "low"];
    const priority = allowed.includes(importance) ? importance : "medium";

    top.append(element("span", `tag ${priority}`, `${priority} priority`));

    card.append(top);
    card.append(element("p", "", item.reason));

    container.append(card);
  });
}

// Transferable skills

function renderTransferable(items) {
  const container = document.getElementById("transferable-list");
  container.replaceChildren();

  if (!items.length) {
    return empty(container, "No transferable skills identified.");
  }

  items.forEach((item) => {
    const chip = element("div", "transfer-item");

    chip.append(element("strong", "", item.skill));
    chip.append(element("small", "", item.why));

    container.append(chip);
  });
}

// Learning roadmap

function renderRoadmap(items) {
  const container = document.getElementById("roadmap-list");
  container.replaceChildren();

  if (!items.length) {
    return empty(container, "No roadmap available.");
  }

  items.forEach((item, index) => {
    const card = element("div", "phase");

    card.append(element("small", "", `PHASE 0${index + 1}`));
    card.append(element("h4", "", item.phase));
    card.append(element("p", "", item.duration));

    const ul = document.createElement("ul");

    (Array.isArray(item.actions) ? item.actions : []).forEach((action) => {
      ul.append(element("li", "", action));
    });

    card.append(ul);
    container.append(card);
  });
}

// Interview questions

function renderQuestions(items) {
  const container = document.getElementById("questions-list");
  container.replaceChildren();

  if (!items.length) {
    return empty(container, "No questions generated.");
  }

  items.forEach((item) => {
    const card = element("div", "question");

    card.append(element("strong", "", item.question));
    card.append(element("p", "", `Focus: ${item.focus}`));

    container.append(card);
  });
}

// Next steps

function renderNextSteps(items) {
  const container = document.getElementById("next-steps");
  container.replaceChildren();

  items.slice(0, 3).forEach((step) => {
    container.append(element("li", "", step));
  });
}

// Main results renderer

function renderAnalysis(data, jobTitle) {
  const score = Math.max(0, Math.min(100, Number(data.matchScore) || 0));

  document.getElementById("result-role").textContent =
    `Analysis for ${jobTitle}`;

  document.getElementById("score").textContent = `${score}%`;

  document.getElementById("score-circle").style.background =
    `conic-gradient(var(--purple) ${score * 3.6}deg, #34415a ${score * 3.6}deg)`;

  document.getElementById("score-label").textContent =
    data.matchLabel || "Your starting point";

  document.getElementById("summary").textContent =
    data.summary || "Review your analysis below.";

  document.getElementById("matching-count").textContent =
    data.matchingSkills.length;

  document.getElementById("missing-count").textContent =
    data.missingSkills.length;

  renderMatching(data.matchingSkills);
  renderMissing(data.missingSkills);
  renderTransferable(data.transferableSkills);
  renderRoadmap(data.roadmap);
  renderQuestions(data.interviewQuestions);
  renderNextSteps(data.nextSteps);

  results.hidden = false;

  results.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// Submit form

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  errorBox.hidden = true;
  results.hidden = true;

  const payload = {
    jobTitle: document.getElementById("job-title").value.trim(),
    experience: document.getElementById("experience").value,
    jobDescription: jdInput.value.trim(),
    skills: skillsInput.value.trim()
  };

  if (!payload.jobTitle || !payload.jobDescription || !payload.skills) {
    errorBox.textContent = "Please complete all required fields.";
    errorBox.hidden = false;
    return;
  }

  analyzeBtn.disabled = true;
  loading.hidden = false;

  try {
    const response = await fetch("/.netlify/functions/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error(
        "The server did not return a valid response. " +
        "Check that the Netlify function is deployed."
      );
    }

    if (!response.ok) {
      throw new Error(result.error || "Analysis failed.");
    }

    if (!result.analysis) {
      throw new Error("Incomplete AI response.");
    }

    renderAnalysis(result.analysis, payload.jobTitle);
  } catch (error) {
    errorBox.textContent = error.message || "Something went wrong.";
    errorBox.hidden = false;
  } finally {
    analyzeBtn.disabled = false;
    loading.hidden = true;
  }
});

// New analysis

document.getElementById("new-analysis").addEventListener("click", () => {
  results.hidden = true;

  document.getElementById("analyzer").scrollIntoView({
    behavior: "smooth"
  });

  document.getElementById("job-title").focus();
});
