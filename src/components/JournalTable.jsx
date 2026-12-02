import { useState, useCallback } from 'react';
import CellPicker from './CellPicker';

function getCellClass(value) {
  if (!value) return 'cell-empty';
  if (value === 'NB') return 'cell-nb';
  if (value === '5') return 'cell-5';
  if (value === '4') return 'cell-4';
  if (value === '3') return 'cell-3';
  if (value === '2') return 'cell-2';
  return '';
}

function calcStudentStats(records, dates) {
  let sum = 0;
  let count = 0;
  let nbCount = 0;

  for (const d of dates) {
    const val = records[d];
    if (val === 'NB') {
      nbCount += 1;
    } else if (val && !Number.isNaN(Number(val))) {
      sum += Number(val);
      count += 1;
    }
  }

  return {
    average: count > 0 ? (sum / count).toFixed(1) : '—',
    nbCount,
  };
}

export default function JournalTable({
  subject,
  onUpdateCell,
  onRemoveStudent,
  onRemoveDate,
}) {
  const [activeCell, setActiveCell] = useState(null);

  const handleCellClick = (e, student, date) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pickerWidth = 216;
    const pickerHeight = 148;

    let left = rect.left + rect.width / 2 - pickerWidth / 2;
    if (left < 12) left = 12;
    if (left + pickerWidth > window.innerWidth - 12) {
      left = window.innerWidth - pickerWidth - 12;
    }

    let top = rect.bottom + 6;
    if (top + pickerHeight > window.innerHeight - 12) {
      top = rect.top - pickerHeight - 6;
    }

    setActiveCell({
      studentId: student.id,
      studentName: student.name,
      date,
      currentValue: student.records[date] || '',
      position: { top, left },
    });
  };

  const handleSelect = useCallback(
    (newValue) => {
      if (!activeCell) return;
      onUpdateCell(activeCell.studentId, activeCell.date, newValue);
      setActiveCell(null);
    },
    [activeCell, onUpdateCell]
  );

  const handleClose = useCallback(() => {
    setActiveCell(null);
  }, []);

  const totalNbAll = subject.students.reduce((acc, s) => {
    return acc + calcStudentStats(s.records, subject.dates).nbCount;
  }, 0);

  const studentAverages = subject.students
    .map((s) => calcStudentStats(s.records, subject.dates).average)
    .filter((a) => a !== '—')
    .map(Number);

  const classAverage =
    studentAverages.length > 0
      ? (studentAverages.reduce((a, b) => a + b, 0) / studentAverages.length).toFixed(1)
      : '—';

  return (
    <div className="journal-table-wrapper">
      <table className="journal-table">
        <thead>
          <tr>
            <th className="col-num sticky-col-1">№</th>
            <th className="col-name sticky-col-2">Talaba F.I.Sh.</th>
            {subject.dates.map((date) => (
              <th key={date} className="col-date">
                <div className="date-header">
                  <span>{date}</span>
                  {subject.dates.length > 1 && (
                    <button
                      type="button"
                      className="header-remove-btn"
                      title={`${date} sanasini o'chirish`}
                      onClick={() => onRemoveDate(date)}
                    >
                      ×
                    </button>
                  )}
                </div>
              </th>
            ))}
            <th className="col-avg">O&apos;rtacha</th>
            <th className="col-nb">NB</th>
          </tr>
        </thead>

        <tbody>
          {subject.students.length === 0 ? (
            <tr>
              <td colSpan={subject.dates.length + 4} className="empty-state">
                Hozircha talabalar yo&apos;q. Yuqoridan yangi talaba qo&apos;shing.
              </td>
            </tr>
          ) : (
            subject.students.map((student, index) => {
              const { average, nbCount } = calcStudentStats(
                student.records,
                subject.dates
              );

              return (
                <tr key={student.id}>
                  <td className="col-num sticky-col-1">{index + 1}</td>
                  <td className="col-name sticky-col-2">
                    <div className="student-name-cell">
                      <span>{student.name}</span>
                      <button
                        type="button"
                        className="row-remove-btn"
                        title={`${student.name}ni ro'yxatdan o'chirish`}
                        onClick={() => onRemoveStudent(student.id)}
                      >
                        ×
                      </button>
                    </div>
                  </td>

                  {subject.dates.map((date) => {
                    const value = student.records[date] || '';
                    const isActive =
                      activeCell?.studentId === student.id &&
                      activeCell?.date === date;

                    return (
                      <td key={date} className="col-grade">
                        <button
                          type="button"
                          className={`grade-cell ${getCellClass(value)} ${
                            isActive ? 'is-active' : ''
                          }`}
                          onClick={(e) => handleCellClick(e, student, date)}
                          title="Baho yoki NB qo'yish / o'zgartirish"
                        >
                          {value || '·'}
                        </button>
                      </td>
                    );
                  })}

                  <td className="col-avg">
                    <span className="avg-badge">{average}</span>
                  </td>
                  <td className="col-nb">
                    <span className={`nb-count ${nbCount > 0 ? 'has-nb' : ''}`}>
                      {nbCount}
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>

        {subject.students.length > 0 && (
          <tfoot>
            <tr>
              <td className="sticky-col-1" />
              <td className="sticky-col-2 summary-label">Jami / O&apos;rtacha</td>
              {subject.dates.map((date) => {
                const dayNb = subject.students.filter(
                  (s) => s.records[date] === 'NB'
                ).length;
                return (
                  <td key={date} className="summary-cell">
                    {dayNb > 0 ? `${dayNb} NB` : '—'}
                  </td>
                );
              })}
              <td className="col-avg summary-avg">{classAverage}</td>
              <td className="col-nb summary-nb">{totalNbAll}</td>
            </tr>
          </tfoot>
        )}
      </table>

      {activeCell && (
        <CellPicker
          currentValue={activeCell.currentValue}
          studentName={activeCell.studentName}
          date={activeCell.date}
          position={activeCell.position}
          onSelect={handleSelect}
          onClose={handleClose}
        />
      )}
    </div>
  );
}

