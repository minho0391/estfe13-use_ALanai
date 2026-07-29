import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
const API_BASE = "/api/v1";
const CLIENT_ID = import.meta.env.VITE_CLIENT_ID;

export default function ApiTest() {
  const [question, setQuestion] = useState("");
  const [summary, setSummary] = useState("");
  const [output, setOutput] = useState("아직 결과가 없습니다.");

  async function ApiRequest(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, options);
    const data = await res.json();

    if (typeof data?.answer === "string") {
      return data.answer;
    }
    if (typeof data?.content === "string") {
      return data.content;
    }

    if (typeof data === "object" && data !== null) {
      return formatResponse(data);
    }
    // return JSON.stringify(data, null, 2);
  }
  function formatResponse(data) {
    const mainSentences = Array.isArray(data.main_sentences)
      ? data.main_sentences.map((sentence, index) => `${index + 1}. ${sentence}`).join("\n\n")
      : data.main_sentences || "내용이 없습니다.";

    const summary = data.summary || "내용이 없습니다.";

    const questions = Array.isArray(data.questions)
      ? data.questions.map((question, index) => `${index + 1}. ${question}`).join("\n\n")
      : data.questions || "내용이 없습니다.";

    return `
      ## 메인 문장
      ${mainSentences}
      ## 요약  
      ${summary}
      ## 질문
      ${questions}
      `.trim();
  }

  async function getAnswer(e) {
    e.preventDefault();
    setOutput("처리중...");
    const qs = new URLSearchParams({
      content: question,
      client_id: CLIENT_ID,
    }).toString();
    // console.log(qs);
    const data = await ApiRequest(`/question?${qs}`);
    setOutput(data);
  }

  async function getSummary(e) {
    e.preventDefault();
    setOutput("처리중...");
    const data = await ApiRequest(`/chrome/page/summary`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        content: summary,
        client_id: CLIENT_ID,
      }),
    });
    console.log(data);
    setOutput(data);
  }
  return (
    <>
      <div className="card">
        <h2>응답 요청하기</h2>
        <p>클라이언트 ID: {CLIENT_ID ? "ok" : "없음"} </p>
        <form action="" onSubmit={getAnswer}>
          <textarea
            name=""
            id=""
            style={{ width: "100%" }}
            value={question}
            onChange={e => setQuestion(e.target.value)}
          ></textarea>
          <button>전송</button>
        </form>
      </div>
      <div className="card">
        <h2>요약 요청하기</h2>
        <form action="" onSubmit={getSummary}>
          <textarea
            name=""
            id=""
            style={{ width: "100%" }}
            value={summary}
            onChange={e => setSummary(e.target.value)}
          ></textarea>
          <button>전송</button>
        </form>
      </div>
      <div>
        <h2>응답</h2>
        {/* <pre className="card">{output}</pre> */}
        <div className="card">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
        </div>
      </div>
    </>
  );
}
