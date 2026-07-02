import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

const API_URL = "http://localhost:8080/api/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [severity, setSeverity] = useState("MEDIUM");

  useEffect(() => { load(); }, []);

  const load = async () => {
    try {
      const res = await axios.get(API_URL);
      setTasks(res.data);
    } catch (err) { alert("Network Error: Backend is not running!"); }
  };

  const addTask = async () => {
    if(!text) return;
    await axios.post(API_URL, { title: text, status: "BACKLOG", severity: severity });
    setText("");
    load();
  };

  const handleAutomation = async (id, current, action) => {
    let next = "";
    let message = "";

    if (action === "FORWARD") {
      if (current === "BACKLOG") next = "DEVELOPMENT";
      else if (current === "DEVELOPMENT") next = "TESTING";
      else if (current === "TESTING") next = "DONE";
      message = prompt(`Work Log for ${next}:`);
    } else {
      next = "DEVELOPMENT"; // Automated Rollback
      message = "QA FAILED: " + prompt("Enter Failure Reason:");
    }

    if (message) {
      await axios.put(`${API_URL}/${id}/status?status=${next}&notes=${message}`);
      load();
    }
  };

  return (
    <div className="container">
      <div className="header">
        <h1>Advanced Workflow Automation</h1>
        <p>Enterprise Lifecycle Management System</p>
      </div>

      <div className="input-section">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter Task Details..." />
        <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
          <option value="CRITICAL">Critical</option>
        </select>
        <button onClick={addTask}>Initialize Task</button>
      </div>

      <div className="board">
        {[
          { title: "Backlog", status: "BACKLOG", btn: "Claim Task" },
          { title: "In Progress", status: "DEVELOPMENT", btn: "Push to QA" },
          { title: "Validation", status: "TESTING", btn: "Approve", fail: true },
          { title: "Completed", status: "DONE", btn: null }
        ].map(col => (
          <div key={col.status} className="column">
            <h3>{col.title}</h3>
            {tasks.filter(t => t.status === col.status).map(t => (
              <div key={t.id} className={`card sev-${t.severity}`}>
                <div className="card-header">
                  <span className="id">#ID-{t.id}</span>
                  <span className="sev">{t.severity}</span>
                </div>
                <p className="title">{t.title}</p>
                <div className="history-box">
                  <strong>Audit Trail:</strong>
                  <p>{t.history}</p>
                </div>
                <div className="actions">
                  {col.btn && <button className="btn-next" onClick={() => handleAutomation(t.id, t.status, "FORWARD")}>{col.btn}</button>}
                  {col.fail && <button className="btn-fail" onClick={() => handleAutomation(t.id, t.status, "BACK")}>Reject</button>}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;