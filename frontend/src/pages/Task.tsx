
import { useState } from 'react';
import {
    MoreVertical, Pencil, Trash2, Ban, CircleDot,
    CheckCircle2, XCircle, ArrowDown, ArrowRight, ArrowUp,
    Loader2
} from 'lucide-react';

import {
    Select, SelectTrigger, SelectContent, SelectItem, SelectValue
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

type Task = {
    id: string;
    type: 'Bug' | 'Feature' | 'Documentation';
    title: string;
    status: 'Backlog' | 'Todo' | 'In Progress' | 'Canceled' | 'Done';
    priority: 'Low' | 'Medium' | 'High';
};

const initialTasks: Task[] = Array.from({ length: 100 }, (_, i) => {
    const statuses: Task['status'][] = ['Backlog', 'Todo', 'In Progress', 'Canceled', 'Done'];
    const priorities: Task['priority'][] = ['Low', 'Medium', 'High'];
    const types: Task['type'][] = ['Bug', 'Feature', 'Documentation'];
    return {
        id: (i + 1).toString().padStart(3, '0'),
        type: types[i % 3],
        title: `Implement responsive layout for dashboard page ${i + 1}`,
        status: statuses[i % 5],
        priority: priorities[i % 3],
    };
});

const TaskList = () => {
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedStatus, setSelectedStatus] = useState<Task['status'] | ''>('');
    const [selectedPriority, setSelectedPriority] = useState<Task['priority'] | ''>('');
    const [selectedView, setSelectedView] = useState<'Title' | 'Status' | 'Priority' | ''>('');
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [openMenuId, setOpenMenuId] = useState<string | null>(null);

    const filtered = tasks
        .filter(t =>
            (!selectedStatus || t.status === selectedStatus) &&
            (!selectedPriority || t.priority === selectedPriority) &&
            t.title.toLowerCase().includes(searchTerm.toLowerCase())
        )
        .sort((a, b) => {
            if (selectedView === 'Title') return a.title.localeCompare(b.title);
            if (selectedView === 'Status') return a.status.localeCompare(b.status);
            if (selectedView === 'Priority') return a.priority.localeCompare(b.priority);
            return 0;
        });

    const renderStatusIcon = (status: Task['status']) => {
        switch (status) {
            case 'Backlog': return <Ban size={14} />;
            case 'Todo': return <CircleDot size={14} />;
            case 'In Progress': return <Loader2 size={14} className="animate-spin" />;
            case 'Done': return <CheckCircle2 size={14} />;
            case 'Canceled': return <XCircle size={14} />;
        }
    };

    const handleEditClick = (task: Task) => {
        setEditingTask(task);
        setOpenMenuId(null);
    };

    const handleDeleteClick = (id: string) => {
        setTasks(prev => prev.filter(t => t.id !== id));
        setOpenMenuId(null);
    };

    const saveEdit = () => {
        if (editingTask) {
            setTasks(prev =>
                prev.map(t => (t.id === editingTask.id ? editingTask : t))
            );
            setEditingTask(null);
        }
    };

    return (
        <div className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
                <div className="flex flex-wrap gap-4 items-center">
                    <h2 className="text-xl font-bold">Tasks</h2>
                    <Input
                        className="w-64"
                        placeholder="Search tasks..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />

               <Select value={selectedStatus} onValueChange={(value) => setSelectedStatus(value as Task['status'] | '')}>

                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Backlog"><Ban size={14} /> Backlog</SelectItem>
                            <SelectItem value="Todo"><CircleDot size={14} /> Todo</SelectItem>
                            <SelectItem value="In Progress"><Loader2 size={14} className="animate-spin" /> In Progress</SelectItem>
                            <SelectItem value="Canceled"><XCircle size={14} /> Canceled</SelectItem>
                            <SelectItem value="Done"><CheckCircle2 size={14} /> Done</SelectItem>
                        </SelectContent>
                    </Select>

                   <Select value={selectedPriority} onValueChange={(value) =>setSelectedPriority(value as Task['priority'] | '') }>

                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="Priority" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Low"><ArrowDown size={14} /> Low</SelectItem>
                            <SelectItem value="Medium"><ArrowRight size={14} /> Medium</SelectItem>
                            <SelectItem value="High"><ArrowUp size={14} /> High</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div>
                    <Select value={selectedView} onValueChange={v => setSelectedView(v as any)}>
                        <SelectTrigger className="w-40">
                            <SelectValue placeholder="View" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Title">Title</SelectItem>
                            <SelectItem value="Status">Status</SelectItem>
                            <SelectItem value="Priority">Priority</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <table className="w-full text-sm border border-gray-300">
                <thead className="bg-gray-100">
                    <tr>
                        <th className="p-2 text-left">ID</th>
                        <th className="p-2 text-left">Title</th>
                        <th className="p-2 text-left">Status</th>
                        <th className="p-2 text-left">Priority</th>
                    </tr>
                </thead>
                <tbody>
                    {filtered.map(task => (
                        <tr key={task.id} className="border-b hover:bg-gray-50">
                            <td className="p-2">{task.id}</td>
                            <td className="p-2">{task.title}</td>
                            <td className="p-2 flex items-center gap-2">
                                {renderStatusIcon(task.status)} {task.status}
                            </td>
                            <td className="p-2">
                                <div className="flex justify-between items-center gap-2">
                                    <span className={`text-xs px-2 py-1 rounded-full flex items-center gap-1
                    ${task.priority === 'High' ? 'bg-red-100 text-red-600' :
                                            task.priority === 'Medium' ? 'bg-yellow-100 text-yellow-600' :
                                                'bg-green-100 text-green-600'}`}>
                                        {task.priority === 'High' && <ArrowUp size={12} />}
                                        {task.priority === 'Medium' && <ArrowRight size={12} />}
                                        {task.priority === 'Low' && <ArrowDown size={12} />}
                                        {task.priority}
                                    </span>
                                    <div className="relative">
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={() => setOpenMenuId(prev => prev === task.id ? null : task.id)}
                                        >
                                            <MoreVertical size={16} />
                                        </Button>
                                        {openMenuId === task.id && (
                                            <div className="absolute right-0 mt-2 w-32 bg-white border rounded shadow z-50">
                                                <button
                                                    onClick={() => handleEditClick(task)}
                                                    className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center gap-2"
                                                >
                                                    <Pencil size={14} /> Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteClick(task.id)}
                                                    className="w-full px-4 py-2 text-left text-red-600 hover:bg-gray-100 flex items-center gap-2"
                                                >
                                                    <Trash2 size={14} /> Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            {editingTask && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded shadow-lg w-96 space-y-4">
                        <h3 className="text-lg font-semibold">Edit Task</h3>
                        <Input
                            value={editingTask.title}
                            onChange={(e) =>
                                setEditingTask({ ...editingTask, title: e.target.value })
                            }
                        />
                        <Select
                            value={editingTask.status}
                            onValueChange={(value) =>
                                setEditingTask({ ...editingTask, status: value as Task['status'] })
                            }
                        >
                            <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Backlog">Backlog</SelectItem>
                                <SelectItem value="Todo">Todo</SelectItem>
                                <SelectItem value="In Progress">In Progress</SelectItem>
                                <SelectItem value="Canceled">Canceled</SelectItem>
                                <SelectItem value="Done">Done</SelectItem>
                            </SelectContent>
                        </Select>
                        <Select
                            value={editingTask.priority}
                            onValueChange={(value) =>
                                setEditingTask({ ...editingTask, priority: value as Task['priority'] })
                            }
                        >
                            <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
                            <SelectContent>
                                <SelectItem value="Low">Low</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                        </Select>
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setEditingTask(null)}>Cancel</Button>
                            <Button onClick={saveEdit}>Save</Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskList;
