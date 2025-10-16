import { FC, useState, useMemo, useRef } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type {
  DateSelectArg,
  EventClickArg,
  EventDropArg,
  EventInput,
} from "@fullcalendar/core";
import { useEventStore, CalendarEvent } from "../store/eventStore";
import { EventForm } from "./EventForm";
import { EventDetails } from "./EventDetails";

interface CalendarViewProps {}

export const CalendarView: FC<CalendarViewProps> = ({}) => {
  const calendarRef = useRef<FullCalendar | null>(null);
  const { events, updateEvent, deleteEvent } = useEventStore();
  const [showEventForm, setShowEventForm] = useState(false);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(
    null
  );
  const [selectedDate, setSelectedDate] = useState<string | undefined>();

  // Convert events to FullCalendar format
  const calendarEvents = useMemo<EventInput[]>(() => {
    return events.map((event) => ({
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.allDay || false,
      backgroundColor: event.color,
      borderColor: event.color,
      textColor: "#ffffff",
      extendedProps: {
        event: event,
      },
    }));
  }, [events]);

  const handleDateSelect = (selectInfo: DateSelectArg) => {
    setSelectedDate(selectInfo.startStr.split("T")[0]);
    setShowEventForm(true);
  };

  const handleEventClick = (clickInfo: EventClickArg) => {
    const event = clickInfo.event.extendedProps.event as CalendarEvent;
    setSelectedEvent(event);
    setShowEventDetails(true);
  };

  const handleEventDrop = (dropInfo: EventDropArg) => {
    const event = dropInfo.event.extendedProps.event as CalendarEvent;
    const start = dropInfo.event.start;
    const end = dropInfo.event.end || start;

    updateEvent(event.id, {
      start: start?.toISOString() || event.start,
      end: end?.toISOString() || event.end,
      allDay: dropInfo.event.allDay,
    });
  };

  const handleEditEvent = () => {
    setShowEventDetails(false);
    setShowEventForm(true);
  };

  const handleDeleteEvent = () => {
    if (selectedEvent) {
      deleteEvent(selectedEvent.id);
      setShowEventDetails(false);
      setSelectedEvent(null);
    }
  };

  const handleCloseForm = () => {
    setShowEventForm(false);
    setSelectedEvent(null);
    setSelectedDate(undefined);
  };

  const handleCloseDetails = () => {
    setShowEventDetails(false);
    setSelectedEvent(null);
  };

  const handleCreateEvent = () => {
    setSelectedEvent(null);
    setSelectedDate(new Date().toISOString().split("T")[0]);
    setShowEventForm(true);
  };

  return (
    <div className="min-h-screen bg-gray-200">
      {/* Header */}
      <header className="bg-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Calendar</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Calendar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <FullCalendar
            ref={calendarRef as any}
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            customButtons={{
              customPrev: {
                text: "Back",
                click: () => {
                  const api =
                    (calendarRef.current as any)?.getApi?.() ||
                    (calendarRef.current as any)?.calendar;
                  api?.prev();
                },
              },
              customNext: {
                text: "Next",
                click: () => {
                  const api =
                    (calendarRef.current as any)?.getApi?.() ||
                    (calendarRef.current as any)?.calendar;
                  api?.next();
                },
              },
              newEvent: {
                text: "Agenda",
                click: () => {
                  handleCreateEvent();
                },
              },
            }}
            headerToolbar={{
              left: "today,customPrev,customNext",
              center: "title",
              right: "dayGridMonth,timeGridWeek,timeGridDay,newEvent",
            }}
            events={calendarEvents}
            editable={true}
            selectable={true}
            selectMirror={true}
            dayMaxEvents={true}
            weekends={true}
            select={handleDateSelect}
            eventClick={handleEventClick}
            eventDrop={handleEventDrop}
            eventResize={(resizeInfo) => {
              const event = resizeInfo.event.extendedProps
                .event as CalendarEvent;
              updateEvent(event.id, {
                start: resizeInfo.event.start?.toISOString() || event.start,
                end: resizeInfo.event.end?.toISOString() || event.end,
              });
            }}
            eventDisplay="block"
            height="auto"
            slotMinTime="00:00:00"
            slotMaxTime="24:00:00"
            allDaySlot={true}
            eventTimeFormat={{
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            }}
            buttonText={{
              today: "Today",
              month: "Month",
              week: "Week",
              day: "Day",
            }}
            firstDay={0}
            locale="en"
          />
        </div>
      </div>

      {/* Event Form Modal */}
      {showEventForm && (
        <EventForm
          event={selectedEvent || undefined}
          onClose={handleCloseForm}
          initialDate={selectedDate}
        />
      )}

      {/* Event Details Modal */}
      {showEventDetails && selectedEvent && (
        <EventDetails
          event={selectedEvent}
          onClose={handleCloseDetails}
          onEdit={handleEditEvent}
          onDelete={handleDeleteEvent}
        />
      )}
    </div>
  );
};
