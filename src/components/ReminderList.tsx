import React, { useState, useEffect } from 'react';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { Reminder } from '../types';
import { Bell, Plus, X, Clock, Calendar, Check, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ReminderList({ patientId }: { patientId: string }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    const q = query(
      collection(db, 'reminders'),
      where('patientId', '==', patientId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Reminder[];
      setReminders(data.sort((a, b) => a.time.localeCompare(b.time)));
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'reminders');
    });

    return () => unsubscribe();
  }, [patientId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !time) return;

    try {
      await addDoc(collection(db, 'reminders'), {
        patientId,
        title,
        time,
        active: true,
        createdAt: serverTimestamp()
      });
      setTitle('');
      setTime('');
      setIsAdding(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'reminders');
    }
  };

  const toggleReminder = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, 'reminders', id), { active: !current });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `reminders/${id}`);
    }
  };

  const deleteReminder = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'reminders', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reminders/${id}`);
    }
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
            <Bell className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900">Health Reminders</h3>
        </div>
        <button 
          onClick={() => setIsAdding(true)}
          className="p-2 bg-slate-900 text-white rounded-xl hover:bg-black transition-colors"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        <AnimatePresence>
          {isAdding && (
            <motion.form 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleAdd}
              className="bg-slate-50 p-4 rounded-2xl space-y-4 mb-4 overflow-hidden border border-blue-100"
            >
              <input 
                placeholder="Medication or Appointment"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full bg-white px-3 py-2 rounded-xl text-sm outline-none focus:ring-1 focus:ring-blue-500"
                autoFocus
              />
              <div className="flex items-center space-x-2">
                <input 
                  type="time"
                  value={time}
                  onChange={e => setTime(e.target.value)}
                  className="bg-white px-3 py-2 rounded-xl text-sm outline-none w-full"
                />
                <button type="submit" className="bg-blue-600 text-white p-2 rounded-xl">
                  <Check className="w-5 h-5" />
                </button>
                <button type="button" onClick={() => setIsAdding(false)} className="bg-slate-200 text-slate-600 p-2 rounded-xl">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {reminders.length === 0 && !isAdding ? (
          <p className="text-center py-6 text-slate-400 text-sm italic">No reminders set</p>
        ) : (
          reminders.map(reminder => (
            <motion.div 
              layout
              key={reminder.id}
              className={`flex items-center justify-between p-4 rounded-2xl border transition-all ${
                reminder.active ? 'bg-white border-slate-100' : 'bg-slate-50 border-transparent opacity-60'
              }`}
            >
              <div className="flex items-center space-x-3">
                <input 
                  type="checkbox"
                  checked={reminder.active}
                  onChange={() => toggleReminder(reminder.id, reminder.active)}
                  className="w-5 h-5 rounded-lg border-slate-200 text-blue-600 focus:ring-blue-500"
                />
                <div>
                  <h4 className={`font-bold text-sm ${reminder.active ? 'text-slate-900' : 'text-slate-500 line-through'}`}>
                    {reminder.title}
                  </h4>
                  <div className="flex items-center text-[10px] text-slate-400 font-bold uppercase mt-0.5">
                    <Clock className="w-3 h-3 mr-1" />
                    {reminder.time}
                  </div>
                </div>
              </div>
              <button onClick={() => deleteReminder(reminder.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
