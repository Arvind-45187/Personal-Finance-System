import { useState, useEffect } from 'react';
import { Calendar as BigCalendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import api from '../utils/api';
import toast from 'react-hot-toast';

const localizer = momentLocalizer(moment);

export default function CalendarPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [view, setView] = useState('month');
    const [date, setDate] = useState(new Date());

    const handleNavigate = (newDate) => setDate(newDate);
    const handleViewChange = (newView) => setView(newView);

    useEffect(() => {
        const fetchExpenses = async () => {
            try {
                // Fetch expenses with a large page size to populate the calendar
                const res = await api.get('/api/expense?size=1000');

                // Map expenses to calendar events
                const mappedEvents = (res.data.data.content || res.data.data || []).map(exp => ({
                    id: exp.id,
                    title: `${exp.title} (₹${exp.amount})`,
                    start: new Date(exp.expenseDate),
                    end: new Date(exp.expenseDate),
                    allDay: true,
                    resource: exp
                }));

                setEvents(mappedEvents);
            } catch (error) {
                toast.error('Failed to load expenses for calendar');
            } finally {
                setLoading(false);
            }
        };
        fetchExpenses();
    }, []);

    const eventStyleGetter = (event) => {
        let backgroundColor = 'var(--accent-orange)';
        if (event.resource.isRecurring) {
            backgroundColor = 'var(--primary)';
        }
        return {
            style: {
                backgroundColor,
                borderRadius: '5px',
                opacity: 0.8,
                color: 'white',
                border: '0px',
                display: 'block'
            }
        };
    };

    return (
        <div className="animate-fade-in" style={{ height: 'calc(100vh - 40px)', display: 'flex', flexDirection: 'column' }}>
            <div className="page-header" style={{ marginBottom: '20px' }}>
                <div>
                    <h1 className="page-header-title">Visual Bill & Subscription Calendar</h1>
                    <p className="page-header-subtitle">Track your upcoming bills and past expenses</p>
                </div>
            </div>

            <div className="card-glass" style={{ flex: 1, minHeight: 0, padding: '24px', display: 'flex', flexDirection: 'column' }}>
                {loading ? (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <div className="spinner"></div>
                    </div>
                ) : (
                    <BigCalendar
                        localizer={localizer}
                        events={events}
                        startAccessor="start"
                        endAccessor="end"
                        style={{ height: '100%', fontFamily: 'var(--font-sans)', flex: 1, minHeight: 0 }}
                        eventPropGetter={eventStyleGetter}
                        views={['month', 'agenda']}
                        date={date}
                        view={view}
                        onNavigate={handleNavigate}
                        onView={handleViewChange}
                    />
                )}
            </div>
            <style>{`
                .rbc-calendar { background: transparent; }
                .rbc-header { padding: 10px; font-weight: 600; color: var(--text-primary); border-bottom: 1px solid var(--border); }
                .rbc-month-view, .rbc-time-view, .rbc-agenda-view { border: 1px solid var(--border); border-radius: 12px; overflow: hidden; background: var(--bg-card); flex: 1; }
                .rbc-day-bg { border-left: 1px solid var(--border); border-bottom: 1px solid var(--border); }
                .rbc-off-range-bg { background: var(--bg-input); }
                .rbc-today { background: var(--bg-glass-hover); }
                .rbc-event { padding: 4px 8px; font-size: 12px; }
                .rbc-btn-group button { cursor: pointer; position: relative; z-index: 10; padding: 4px 12px; border-radius: 6px; }
            `}</style>
        </div>
    );
}
