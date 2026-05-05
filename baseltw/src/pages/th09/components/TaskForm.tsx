import React, { useEffect } from 'react';
import { Modal, Form, Input, Select, DatePicker } from 'antd';
import { TH09 } from '@/models/th09';
import moment from 'moment';

interface TaskFormProps {
  visible: boolean;
  onCancel: () => void;
  onSave: (values: Omit<TH09.Task, 'id'>) => void;
  initialValues?: TH09.Task;
}

const { Option } = Select;
const { TextArea } = Input;

const TaskForm: React.FC<TaskFormProps> = ({ visible, onCancel, onSave, initialValues }) => {
  const [form] = Form.useForm();

  useEffect(() => {
    if (visible) {
      if (initialValues) {
        form.setFieldsValue({
          ...initialValues,
          deadline: initialValues.deadline ? moment(initialValues.deadline) : undefined,
        });
      } else {
        form.resetFields();
        form.setFieldsValue({ status: 'TODO', priority: 'Medium' });
      }
    }
  }, [visible, initialValues, form]);

  const handleOk = () => {
    form.validateFields().then(values => {
      onSave({
        ...values,
        deadline: values.deadline ? values.deadline.toISOString() : undefined,
        tags: values.tags || [],
      });
    });
  };

  return (
    <Modal
      title={initialValues ? 'Sửa công việc' : 'Thêm công việc mới'}
      visible={visible}
      onOk={handleOk}
      onCancel={onCancel}
      okText="Lưu"
      cancelText="Hủy"
      destroyOnClose
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="title"
          label="Tên công việc"
          rules={[{ required: true, message: 'Vui lòng nhập tên công việc!' }]}
        >
          <Input placeholder="Nhập tên công việc" />
        </Form.Item>

        <Form.Item name="description" label="Mô tả">
          <TextArea rows={3} placeholder="Nhập mô tả (tùy chọn)" />
        </Form.Item>

        <Form.Item name="deadline" label="Hạn chót (Deadline)">
          <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" placeholder="Chọn ngày hoàn thành" />
        </Form.Item>

        <Form.Item
          name="priority"
          label="Mức độ ưu tiên"
          rules={[{ required: true, message: 'Vui lòng chọn mức độ ưu tiên!' }]}
        >
          <Select placeholder="Chọn mức độ ưu tiên">
            <Option value="High">Cao (High)</Option>
            <Option value="Medium">Trung bình (Medium)</Option>
            <Option value="Low">Thấp (Low)</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="status"
          label="Trạng thái"
          rules={[{ required: true, message: 'Vui lòng chọn trạng thái!' }]}
        >
          <Select placeholder="Chọn trạng thái">
            <Option value="TODO">Cần làm (To Do)</Option>
            <Option value="IN_PROGRESS">Đang làm (In Progress)</Option>
            <Option value="DONE">Hoàn thành (Done)</Option>
          </Select>
        </Form.Item>

        <Form.Item name="tags" label="Thẻ (Tags)">
          <Select
            mode="tags"
            style={{ width: '100%' }}
            placeholder="Thêm thẻ (nhấn Enter để thêm)"
            tokenSeparators={[',']}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TaskForm;
