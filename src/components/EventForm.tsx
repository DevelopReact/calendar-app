import { FC, useState, useEffect } from 'react';
import { SketchPicker, ColorResult } from 'react-color';
import { useEventStore, CalendarEvent } from '../store/eventStore';

interface EventFormProps {
  event?: CalendarEvent;
  onClose: () => void;
  initialDate?: string;
}

export const EventForm: FC<EventFormProps> = ({ event, onClose, initialDate }) => {
  const { addEvent, updateEvent } = useEventStore();
  const [title, setTitle] = useState(event?.title || '');
  const [startDate, setStartDate] = useState(
    event?.start ? event.start.split('T')[0] : initialDate || new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState(
    event?.start && !event.allDay ? event.start.split('T')[1]?.slice(0, 5) : '09:00'
  );
  const [endDate, setEndDate] = useState(
    event?.end ? event.end.split('T')[0] : initialDate || new Date().toISOString().split('T')[0]
  );
  const [endTime, setEndTime] = useState(
    event?.end && !event.allDay ? event.end.split('T')[1]?.slice(0, 5) : '10:00'
  );
  const [allDay, setAllDay] = useState(event?.allDay || false);
  const [color, setColor] = useState(event?.color || '#3788d8');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setStartDate(event.start.split('T')[0]);
      setEndDate(event.end.split('T')[0]);
      setColor(event.color);
      setAllDay(event.allDay || false);
      
      if (!event.allDay) {
        setStartTime(event.start.split('T')[1]?.slice(0, 5) || '09:00');
        setEndTime(event.end.split('T')[1]?.slice(0, 5) || '10:00');
      }
    }
  }, [event]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = 'Title is required';
    } else if (title.length > 30) {
      newErrors.title = 'Title must be 30 characters or less';
    }

    if (!allDay) {
      if (!startTime || !endTime) {
        newErrors.time = 'Start and end times are required';
      } else {
        const start = new Date(`${startDate}T${startTime}`);
        const end = new Date(`${endDate}T${endTime}`);
        if (end <= start) {
          newErrors.time = 'End time must be after start time';
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      return;
    }

    const startDateTime = allDay ? startDate : `${startDate}T${startTime}:00`;
    const endDateTime = allDay 
      ? endDate 
      : `${endDate}T${endTime}:00`;

    const eventData: Omit<CalendarEvent, 'id'> = {
      title: title.trim(),
      start: startDateTime,
      end: endDateTime,
      color,
      allDay,
    };

    if (event) {
      updateEvent(event.id, eventData);
    } else {
      addEvent(eventData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">
            {event ? 'Edit Event' : 'New Event'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={30}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter event title (max 30 chars)"
            />
            {errors.title && (
              <p className="text-red-500 text-sm mt-1">{errors.title}</p>
            )}
            <p className="text-xs text-gray-500 mt-1">{title.length}/30</p>
          </div>

          <div>
            <label className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={allDay}
                onChange={(e) => setAllDay(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">All Day</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {!allDay && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Start Time
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            {!allDay && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  End Time
                </label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}
          </div>

          {errors.time && (
            <p className="text-red-500 text-sm">{errors.time}</p>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <div className="flex items-center space-x-3">
              <button
                type="button"
                onClick={() => setShowColorPicker(!showColorPicker)}
                className="w-12 h-12 rounded border-2 border-gray-300 shadow-sm"
                style={{ backgroundColor: color }}
              />
              <span className="text-sm text-gray-600">{color}</span>
            </div>
            {showColorPicker && (
              <div className="absolute z-10 mt-2">
                <div className="fixed inset-0" onClick={() => setShowColorPicker(false)} />
                <SketchPicker
                  color={color}
                  onChange={(color: ColorResult) => setColor(color.hex)}
                />
              </div>
            )}
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              {event ? 'Update Event' : 'Create Event'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


