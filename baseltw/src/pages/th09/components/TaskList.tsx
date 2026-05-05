import React, { useState } from 'react';
import { Table, Tag, Button, Input, Space, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { TH09 } from '@/models/th09';
import moment from 'moment';
import type { ColumnsType } from 'antd/es/table';

interface TaskListProps {
  onEditTask: (task: TH09.Task) => void;
}

const statusColors: Record<TH09.TaskStatus, string> = {
  TODO: 'default',
  IN_PROGRESS: 'processing',
  DONE: 'success',
};

const statusLabels: Record<TH09.TaskStatus, string> = {
  TODO: 'Cần làm',
  IN_PROGRESS: 'Đang làm',
  DONE: 'Hoàn thành',
};

const priorityColors: Record<TH09.TaskPriority, string> = {
  High: 'red',
  Medium: 'orange',
  Low: 'green',
};

const TaskList: React.FC<TaskListProps> = ({ onEditTask }) => {
  const { tasks, deleteTask } = useModel('th09');
  const [searchText, setSearchText] = useState('');

  const filteredTasks = tasks.filter(t => 
    t.title.toLowerCase().includes(searchText.toLowerCase()) || 
    (t.description || '').toLowerCase().includes(searchText.toLowerCase())
  );

  const columns: ColumnsType<TH09.Task> = [
    {
      title: 'Tên công việc',
      dataIndex: 'title',
      key: 'title',
      sorter: (a, b) => a.title.localeCompare(b.title),
      render: (text, record) => (
        <div>
          <div style={{ fontWeight: 'bold' }}>{text}</div>
          <div style={{ fontSize: '12px', color: '#666' }}>{record.description}</div>
        </div>
      )
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      filters: [
        { text: 'Cần làm', value: 'TODO' },
        { text: 'Đang làm', value: 'IN_PROGRESS' },
        { text: 'Hoàn thành', value: 'DONE' },
      ],
      onFilter: (value, record) => record.status === value,
      render: (status: TH09.TaskStatus) => (
        <Tag color={statusColors[status]}>{statusLabels[status]}</Tag>
      ),
    },
    {
      title: 'Độ ưu tiên',
      dataIndex: 'priority',
      key: 'priority',
      sorter: (a, b) => {
        const pOrder = { High: 3, Medium: 2, Low: 1 };
        return pOrder[a.priority] - pOrder[b.priority];
      },
      render: (priority: TH09.TaskPriority) => (
        <Tag color={priorityColors[priority]}>{priority}</Tag>
      ),
    },
    {
      title: 'Deadline',
      dataIndex: 'deadline',
      key: 'deadline',
      sorter: (a, b) => {
        if (!a.deadline) return 1;
        if (!b.deadline) return -1;
        return moment(a.deadline).valueOf() - moment(b.deadline).valueOf();
      },
      render: (deadline: string) => {
        if (!deadline) return '-';
        const isOverdue = moment(deadline).isBefore(moment(), 'day');
        return (
          <span style={{ color: isOverdue ? '#cf1322' : 'inherit' }}>
            {moment(deadline).format('DD/MM/YYYY')}
          </span>
        );
      },
    },
    {
      title: 'Thẻ (Tags)',
      dataIndex: 'tags',
      key: 'tags',
      render: (tags: string[]) => (
        <Space size={[0, 4]} wrap>
          {tags?.map(tag => <Tag key={tag}>{tag}</Tag>)}
        </Space>
      ),
    },
    {
      title: 'Thao tác',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button type="link" icon={<EditOutlined />} onClick={() => onEditTask(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Bạn có chắc chắn muốn xóa?"
            onConfirm={() => deleteTask(record.id)}
            okText="Xóa"
            cancelText="Hủy"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ marginTop: '20px' }}>
      <div style={{ marginBottom: 16 }}>
        <Input
          placeholder="Tìm kiếm công việc..."
          prefix={<SearchOutlined />}
          value={searchText}
          onChange={e => setSearchText(e.target.value)}
          style={{ width: 300 }}
        />
      </div>
      <Table 
        columns={columns} 
        dataSource={filteredTasks} 
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
};

export default TaskList;
