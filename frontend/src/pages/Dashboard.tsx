import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LayoutDashboard, CheckCircle2, AlertCircle, ListTodo, LogOut, Plus } from 'lucide-react';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';
import type { DashboardSummary, Task } from '../types';
import CreateTaskModal from '../components/CreateTaskModal';

const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: summary } = useQuery<DashboardSummary>({
    queryKey: ['dashboard-summary'],
    queryFn: async () => {
      const { data } = await api.get('/dashboard');
      return data;
    },
  });

  const { data: tasks } = useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: async () => {
      const { data } = await api.get('/tasks');
      return data;
    },
  });

  const toggleTaskStatus = async (id: string) => {
    try {
      await api.patch(`/tasks/${id}/status`);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
    } catch (err) {
      console.error('Error toggling status:', err);
    }
  };

  const onTaskCreated = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
    queryClient.invalidateQueries({ queryKey: ['dashboard-summary'] });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar Simples */}
      <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col hidden lg:flex">
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-primary-600 p-2 rounded-lg">
            <ListTodo className="text-white w-6 h-6" />
          </div>
          <span className="text-xl font-bold text-slate-900">ProEducador</span>
        </div>

        <nav className="flex-1 space-y-2">
          <button className="flex items-center gap-3 px-4 py-3 bg-primary-50 text-primary-600 rounded-xl font-medium w-full text-left">
            <LayoutDashboard className="w-5 h-5" /> Dashboard
          </button>
        </nav>

        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:bg-slate-50 rounded-xl transition-colors font-medium mt-auto w-full text-left"
        >
          <LogOut className="w-5 h-5" /> Sair
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Olá, {user?.name}! 👋</h1>
            <p className="text-slate-500">Aqui está o resumo do seu dia.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-primary-100 transition-all hover:-translate-y-0.5"
          >
            <Plus className="w-5 h-5" /> Nova Tarefa
          </button>
        </header>

        {/* Métrica / KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <MetricCard 
            title="Total de Tarefas" 
            value={summary?.totalTasks || 0} 
            icon={<ListTodo className="w-6 h-6 text-blue-600" />} 
            bgColor="bg-blue-50"
          />
          <MetricCard 
            title="Finalizadas Hoje" 
            value={summary?.doneToday || 0} 
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-600" />} 
            bgColor="bg-emerald-50"
          />
          <MetricCard 
            title="Atrasadas" 
            value={summary?.delayedTasks || 0} 
            icon={<AlertCircle className="w-6 h-6 text-rose-600" />} 
            bgColor="bg-rose-50"
          />
          <MetricCard 
            title="Pendentes" 
            value={summary?.pendingTasks || 0} 
            icon={<LayoutDashboard className="w-6 h-6 text-amber-600" />} 
            bgColor="bg-amber-50"
          />
        </div>

        {/* Lista de Tarefas */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-6">Suas Tarefas</h2>
          <div className="space-y-4">
            {tasks?.map((task: Task) => (
              <div key={task.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 hover:border-primary-200 transition-colors">
                <div className="flex items-center gap-4">
                  <input 
                    type="checkbox" 
                    checked={task.status === 'COMPLETED'} 
                    onChange={() => toggleTaskStatus(task.id)}
                    className="w-5 h-5 rounded-md border-slate-300 text-primary-600 focus:ring-primary-500 cursor-pointer" 
                  />
                  <div>
                    <h3 className={`font-semibold ${task.status === 'COMPLETED' ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                      {task.title}
                    </h3>
                    {task.description && <p className="text-sm text-slate-500">{task.description}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getPriorityColor(task.priority)}`}>
                    {task.priority === 'URGENT' ? 'Urgente' : task.priority === 'HIGH' ? 'Alta' : task.priority === 'MEDIUM' ? 'Média' : 'Baixa'}
                  </span>
                </div>
              </div>
            ))}
            {(!tasks || tasks.length === 0) && (
              <div className="text-center py-10 grayscale opacity-50">
                <p>Nenhuma tarefa encontrada. Comece criando uma!</p>
              </div>
            )}
          </div>
        </section>

        <CreateTaskModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSuccess={onTaskCreated}
        />
      </main>
    </div>
  );
};

const MetricCard: React.FC<{ title: string, value: number, icon: React.ReactNode, bgColor: string }> = ({ title, value, icon, bgColor }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
    <div className={`${bgColor} p-3 rounded-xl`}>
      {icon}
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="text-2xl font-bold text-slate-900">{value}</p>
    </div>
  </div>
);

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'URGENT': return 'bg-rose-100 text-rose-700';
    case 'HIGH': return 'bg-orange-100 text-orange-700';
    case 'MEDIUM': return 'bg-blue-100 text-blue-700';
    case 'LOW': return 'bg-slate-100 text-slate-700';
    default: return 'bg-slate-100 text-slate-700';
  }
};

export default Dashboard;
