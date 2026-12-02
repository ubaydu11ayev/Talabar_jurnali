import { useEffect, useRef } from 'react';

const GRADE_OPTIONS = [
  { value: '5', label: '5', title: "A'lo", className: 'opt-5' },
  { value: '4', label: '4', title: 'Yaxshi', className: 'opt-4' },
  { value: '3', label: '3', title: 'Qoniqarli', className: 'opt-3' },
  { value: '2', label: '2', title: 'Qoniqarsiz', className: 'opt-2' },
];

export default function CellPicker({
  currentValue,
  studentName,
  date,
  position,
  onSelect,
  onClose,
}) {
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (['2', '3', '4', '5'].includes(e.key)) {
        onSelect(e.key);
      } else if (e.key.toLowerCase() === 'n') {
        onSelect('NB');
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        onSelect('');
      }
    };

    const handleClickOutside = (e) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [onSelect, onClose]);

  const style = {
    top: `${position.top}px`,
    left: `${position.left}px`,
  };

  return (
    <div
      ref={pickerRef}
      className="cell-picker"
      style={style}
      role="dialog"
      aria-label={`${studentName} - ${date}`}
    >
      <div className="picker-header">
        <span className="picker-student" title={studentName}>
          {studentName}
        </span>
        <span className="picker-date">{date}</span>
      </div>

      <div className="picker-grades">
        {GRADE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            title={`${opt.title} (${opt.value})`}
            className={`picker-btn ${opt.className} ${
              currentValue === opt.value ? 'is-selected' : ''
            }`}
            onClick={() => onSelect(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="picker-actions">
        <button
          type="button"
          className={`picker-btn opt-nb ${
            currentValue === 'NB' ? 'is-selected' : ''
          }`}
          onClick={() => onSelect('NB')}
          title="Dars qoldirdi (N)"
        >
          NB (Kelmagan)
        </button>

        {currentValue && (
          <button
            type="button"
            className="picker-btn opt-clear"
            onClick={() => onSelect('')}
            title="Katakni tozalash (Delete)"
          >
            Tozalash
          </button>
        )}
      </div>
    </div>
  );
}

