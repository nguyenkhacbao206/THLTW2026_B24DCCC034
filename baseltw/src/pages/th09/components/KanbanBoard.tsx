import React from 'react';
import { useModel } from 'umi';
import { DragDropContext, Droppable, Draggable, DropResult } from 'react-beautiful-dnd';
import { Card, Tag, Typography, Popconfirm } from 'antd';
import { EditOutlined, DeleteOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { TH09 } from '@/models/th09';
import moment from 'moment';

interface KanbanBoardProps {
  onEditTask: (task: TH09.Task) => void;
}

const COLUMN_TYPES: { id: TH09.TaskStatus; title: string; color: string }[] = [
  { id: 'TODO', title: 'Cần làm', color: '#f0f2f5' },
  { id: 'IN_PROGRESS', title: 'Đang làm', color: '#e6f7ff' },
  { id: 'DONE', title: 'Hoàn thành', color: '#f6ffed' },
];

const priorityColors: Record<TH09.TaskPriority, string> = {
  High: 'red',
  Medium: 'orange',
  Low: 'green',
};

const KanbanBoard: React.FC<KanbanBoardProps> = ({ onEditTask }) => {
  const { tasks, moveTask, deleteTask } = useModel('th09');

  const onDragEnd = (result: DropResult) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (source.droppableId === destination.droppableId && source.index === destination.index) {
      return;
    }

    moveTask(
      source.index,
      destination.index,
      draggableId,
      source.droppableId as TH09.TaskStatus,
      destination.droppableId as TH09.TaskStatus
    );
  };

  return (
    <DragDropContext onDragEnd={onDragEnd}>
      <div style={{ display: 'flex', gap: '20px', marginTop: '20px', minHeight: '60vh' }}>
        {COLUMN_TYPES.map((column) => {
          const columnTasks = tasks.filter((t) => t.status === column.id);

          return (
            <div key={column.id} style={{ flex: 1, display: 'flex', flexDirection: 'column', background: column.color, padding: '16px', borderRadius: '8px' }}>
              <Typography.Title level={4} style={{ textAlign: 'center', marginBottom: '16px' }}>
                {column.title} ({columnTasks.length})
              </Typography.Title>
              
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    style={{
                      flexGrow: 1,
                      minHeight: '100px',
                      padding: '8px',
                      background: snapshot.isDraggingOver ? 'rgba(0,0,0,0.05)' : 'transparent',
                      borderRadius: '4px'
                    }}
                  >
                    {columnTasks.map((task, index) => (
                      <Draggable key={task.id} draggableId={task.id} index={index}>
                        {(provided, snapshot) => {
                          const isOverdue = task.deadline && moment(task.deadline).isBefore(moment(), 'day') && task.status !== 'DONE';

                          return (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              style={{
                                ...provided.draggableProps.style,
                                marginBottom: '12px',
                                userSelect: 'none',
                              }}
                            >
                              <Card
                                size="small"
                                title={task.title}
                                extra={<Tag color={priorityColors[task.priority]}>{task.priority}</Tag>}
                                hoverable
                                style={{
                                  boxShadow: snapshot.isDragging ? '0 4px 12px rgba(0,0,0,0.15)' : '0 1px 2px rgba(0,0,0,0.05)',
                                  borderLeft: `4px solid ${isOverdue ? '#cf1322' : priorityColors[task.priority]}`,
                                }}
                                actions={[
                                  <EditOutlined key="edit" onClick={() => onEditTask(task)} />,
                                  <Popconfirm
                                    title="Xóa công việc này?"
                                    onConfirm={() => deleteTask(task.id)}
                                    okText="Có"
                                    cancelText="Không"
                                  >
                                    <DeleteOutlined key="delete" style={{ color: 'red' }} />
                                  </Popconfirm>
                                ]}
                              >
                                {task.description && (
                                  <div style={{ marginBottom: 8, color: '#666' }}>{task.description}</div>
                                )}
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                                  {task.tags?.map(tag => <Tag key={tag} style={{ fontSize: 10, padding: '0 4px' }}>{tag}</Tag>)}
                                </div>
                                {task.deadline && (
                                  <div style={{ color: isOverdue ? '#cf1322' : '#888', fontSize: '12px' }}>
                                    <ClockCircleOutlined style={{ marginRight: 4 }} />
                                    {moment(task.deadline).format('DD/MM/YYYY')}
                                    {isOverdue && <span style={{ marginLeft: 4 }}>(Quá hạn)</span>}
                                  </div>
                                )}
                              </Card>
                            </div>
                          );
                        }}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          );
        })}
      </div>
    </DragDropContext>
  );
};

export default KanbanBoard;
