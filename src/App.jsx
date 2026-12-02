import { useState, useEffect } from 'react';
import { INITIAL_GROUPS } from './data/initialData';
import JournalTable from './components/JournalTable';

const STORAGE_KEY = 'talabalar_jurnali_v3';

function loadInitialGroups() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_GROUPS;
}

export default function App() {
  const [subjects, setSubjects] = useState(loadInitialGroups);
  const [activeSubjectId, setActiveSubjectId] = useState(
    () => loadInitialGroups()[0].id
  );
  const [newStudentName, setNewStudentName] = useState('');
  const [newDate, setNewDate] = useState('');
  const [editingGroupId, setEditingGroupId] = useState(null);
  const [editingGroupName, setEditingGroupName] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects));
    } catch {
      // ignore storage errors
    }
  }, [subjects]);

  const activeSubject =
    subjects.find((s) => s.id === activeSubjectId) || subjects[0];

  const handleUpdateCell = (studentId, date, newValue) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== activeSubject.id) return subj;
        return {
          ...subj,
          students: subj.students.map((student) => {
            if (student.id !== studentId) return student;
            const nextRecords = { ...student.records };
            if (!newValue) {
              delete nextRecords[date];
            } else {
              nextRecords[date] = newValue;
            }
            return { ...student, records: nextRecords };
          }),
        };
      })
    );
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const trimmed = newStudentName.trim();
    if (!trimmed) return;

    const newStudent = {
      id: `s-${Date.now()}`,
      name: trimmed,
      records: {},
    };

    setSubjects((prev) =>
      prev.map((subj) =>
        subj.id === activeSubject.id
          ? { ...subj, students: [...subj.students, newStudent] }
          : subj
      )
    );
    setNewStudentName('');
  };

  const handleRemoveStudent = (studentId) => {
    setSubjects((prev) =>
      prev.map((subj) =>
        subj.id === activeSubject.id
          ? {
              ...subj,
              students: subj.students.filter((st) => st.id !== studentId),
            }
          : subj
      )
    );
  };

  const handleAddDate = (e) => {
    e.preventDefault();
    const trimmed = newDate.trim();
    if (!trimmed || activeSubject.dates.includes(trimmed)) return;

    setSubjects((prev) =>
      prev.map((subj) =>
        subj.id === activeSubject.id
          ? { ...subj, dates: [...subj.dates, trimmed] }
          : subj
      )
    );
    setNewDate('');
  };

  const handleRemoveDate = (dateToRemove) => {
    setSubjects((prev) =>
      prev.map((subj) => {
        if (subj.id !== activeSubject.id) return subj;
        return {
          ...subj,
          dates: subj.dates.filter((d) => d !== dateToRemove),
          students: subj.students.map((st) => {
            const nextRecords = { ...st.records };
            delete nextRecords[dateToRemove];
            return { ...st, records: nextRecords };
          }),
        };
      })
    );
  };

  const handleReset = () => {
    setSubjects(INITIAL_GROUPS);
    setActiveSubjectId(INITIAL_GROUPS[0].id);
    setEditingGroupId(null);
  };

  const startEditingGroup = (subj) => {
    setEditingGroupId(subj.id);
    setEditingGroupName(subj.name);
  };

  const saveGroupName = (groupId) => {
    const trimmed = editingGroupName.trim();
    if (trimmed) {
      setSubjects((prev) =>
        prev.map((subj) =>
          subj.id === groupId ? { ...subj, name: trimmed } : subj
        )
      );
    }
    setEditingGroupId(null);
  };

  return (
    <div className="page-shell">
      <div className="journal-card">
        <header className="journal-header">
          <div className="header-title-row">
            <div className="brand">
              <div className="brand-emblem" aria-hidden="true">
                J
              </div>
              <div>
                <h1>Talabalar Jurnali</h1>
                <p className="subtitle">
                  {activeSubject.name} · {activeSubject.students.length} ta talaba
                </p>
              </div>
            </div>

            <button
              type="button"
              className="reset-btn"
              onClick={handleReset}
              title="Dastlabki namuna ma'lumotlariga qaytarish"
            >
              Tiklash
            </button>
          </div>

          <div className="subject-tabs" role="tablist" aria-label="Guruhlar">
            {subjects.map((subj) => {
              const isActive = subj.id === activeSubject.id;
              const isEditing = editingGroupId === subj.id;

              if (isEditing) {
                return (
                  <input
                    key={subj.id}
                    type="text"
                    className="group-tab-input"
                    value={editingGroupName}
                    autoFocus
                    aria-label="Guruh raqamini tahrirlash"
                    onChange={(e) => setEditingGroupName(e.target.value)}
                    onBlur={() => saveGroupName(subj.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') saveGroupName(subj.id);
                      if (e.key === 'Escape') setEditingGroupId(null);
                    }}
                  />
                );
              }

              return (
                <div
                  key={subj.id}
                  className={`subject-tab-wrap ${isActive ? 'is-active' : ''}`}
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`subject-tab ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveSubjectId(subj.id)}
                    onDoubleClick={() => startEditingGroup(subj)}
                    title="Guruh raqamini o'zgartirish uchun ikki marta bosing"
                  >
                    {subj.name}
                  </button>
                  <button
                    type="button"
                    className={`tab-edit-btn ${isActive ? 'is-active' : ''}`}
                    onClick={() => startEditingGroup(subj)}
                    title={`${subj.name} raqamini o'zgartirish`}
                    aria-label={`${subj.name} raqamini o'zgartirish`}
                  >
                    ✎
                  </button>
                </div>
              );
            })}
          </div>
        </header>

        <div className="toolbar">
          <form className="inline-form" onSubmit={handleAddStudent}>
            <input
              type="text"
              value={newStudentName}
              onChange={(e) => setNewStudentName(e.target.value)}
              placeholder="Yangi talaba F.I.Sh."
              aria-label="Yangi talaba ismi"
            />
            <button type="submit" className="btn-sky">
              + Talaba
            </button>
          </form>

          <form className="inline-form" onSubmit={handleAddDate}>
            <input
              type="text"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              placeholder="Sana (mas. 16.12)"
              aria-label="Yangi sana"
              className="date-input"
            />
            <button type="submit" className="btn-sky-outline">
              + Sana
            </button>
          </form>
        </div>

        <JournalTable
          subject={activeSubject}
          onUpdateCell={handleUpdateCell}
          onRemoveStudent={handleRemoveStudent}
          onRemoveDate={handleRemoveDate}
        />

        <footer className="journal-footer">
          <div className="legend">
            <span className="legend-item">
              <i className="dot dot-5" /> 5 — A&apos;lo
            </span>
            <span className="legend-item">
              <i className="dot dot-4" /> 4 — Yaxshi
            </span>
            <span className="legend-item">
              <i className="dot dot-3" /> 3 — Qoniqarli
            </span>
            <span className="legend-item">
              <i className="dot dot-2" /> 2 — Qoniqarsiz
            </span>
            <span className="legend-item">
              <i className="dot dot-nb" /> NB — Dars qoldirgan
            </span>
          </div>
          <span className="hint-text">
            Katakka bosing (yoki klaviaturada 2–5, N, Delete)
          </span>
        </footer>
      </div>
    </div>
  );
}
