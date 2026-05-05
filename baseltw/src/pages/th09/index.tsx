import React, { useState } from 'react'; // Trigger re-check
import { PageContainer } from '@ant-design/pro-layout';
import { Tabs, Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useModel } from 'umi';

import Dashboard from './components/Dashboard';
import KanbanBoard from './components/KanbanBoard';
import TaskList from './components/TaskList';
import TaskForm from './components/TaskForm';
import { TH09 } from '@/models/th09';

const { TabPane } = Tabs;

const TH09Index: React.FC = () => {
  const { tasks, addTask, editTask } = useModel('th09');

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<TH09.Task | undefined>(undefined);

  const showModal = (task?: TH09.Task) => {
    setEditingTask(task);
    setIsModalVisible(true);
  };

  const handleCancel = () => {
    setIsModalVisible(false);
    setEditingTask(undefined);
  };

  const handleSave = (values: Omit<TH09.Task, 'id'>) => {
    if (editingTask) {
      editTask(editingTask.id, values);
    } else {
      addTask(values);
    }
    setIsModalVisible(false);
    setEditingTask(undefined);
  };

  return (
    <PageContainer
      title="Quản Lý Công Việc (Kanban)"
      extra={[
        <Button key="add" type="primary" icon={<PlusOutlined />} onClick={() => showModal()}>
          Thêm Công Việc
        </Button>,
      ]}
    >
      <div style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
        <Tabs defaultActiveKey="1">
          <TabPane tab="Dashboard" key="1">
            <Dashboard tasks={tasks} />
          </TabPane>
          <TabPane tab="Kanban Board" key="2">
            <KanbanBoard onEditTask={showModal} />
          </TabPane>
          <TabPane tab="Danh Sách" key="3">
            <TaskList onEditTask={showModal} />
          </TabPane>
        </Tabs>
      </div>

      <TaskForm
        visible={isModalVisible}
        onCancel={handleCancel}
        onSave={handleSave}
        initialValues={editingTask}
      />
    </PageContainer>
  );
};

export default TH09Index;
