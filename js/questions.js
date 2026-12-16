(function (root) {
  "use strict";

  let t1 = root.QUESTIONS_T1;
  let t2 = root.QUESTIONS_T2;

  if ((!t1 || !t2) && typeof require === "function") {
    t1 = require("./questions-t1.js");
    t2 = require("./questions-t2.js");
  }

  const QUESTIONS = [...(t1 || []), ...(t2 || [])];

  if (typeof module !== "undefined" && module.exports) {
    module.exports = QUESTIONS;
  }
  root.QUIZ_QUESTIONS = QUESTIONS;
})(typeof window !== "undefined" ? window : globalThis);
