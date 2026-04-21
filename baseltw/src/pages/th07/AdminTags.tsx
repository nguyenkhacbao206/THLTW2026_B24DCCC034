import React, { useState } from 'react';
import { Card, Table, Button, Space, Modal, Form, Input, Popconfirm, message, Typography } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { TH07, TH07ModelType } from '@/models/th07';
import type { ColumnsType } from 'antd/lib/table';

const { Title } = Typography;

const AdminTags: React.FC = () => {
  const { tags, posts, setTags } = useModel('th07' as any) as unknown as TH07ModelType;


  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingTag, setEditingTag] = useState<TH07.Tag | null>(null);
  const [form] = Form.useForm();

  const handleAdd = () => {
    setEditingTag(null);
    form.resetFields();
    setIsModalVisible(true);
  };

  const handleEdit = (tag: TH07.Tag) => {
    setEditingTag(tag);
    form.setFieldsValue(tag);
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    const isTagUsed = posts.some(p => p.tags.includes(id));
    if (isTagUsed) {
      message.error('Không thể xóa thẻ đang được sử dụng trong bài viết!');
      return;
    }
    const newTags = tags.filter((t) => t.id !== id);
    setTags(newTags);
    message.success('Đã xóa thẻ thành công!');
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      if (editingTag) {
        const newTags = tags.map((t) => (t.id === editingTag.id ? { ...t, ...values } : t));
        setTags(newTags);
        message.success('Đã cập nhật thẻ thành công!');
      } else {
        const newTag: TH07.Tag = {
          id: Date.now().toString(),
          name: values.name,
        };
        setTags([...tags, newTag]);
        message.success('Đã thêm thẻ mới thành công!');
      }
      setIsModalVisible(false);
    });
  };

  const columns: ColumnsType<TH07.Tag> = [
    {
      title: 'STT',
      key: 'index',
      width: 80,
      render: (_: any, __: any, index: number) => index + 1,
    },
    {
      title: 'Tên thẻ',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Số bài viết',
      key: 'postCount',
      render: (_: any, record: TH07.Tag) => {
        const count = posts.filter((p: TH07.Post) => p.tags.includes(record.id)).length;
        return <Typography.Text>{count}</Typography.Text>;
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      width: 150,
      render: (_: any, record: TH07.Tag) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm title="Bạn có chắc chắn muốn xóa thẻ này?" onConfirm={() => handleDelete(record.id)} okText="Xóa" cancelText="Hủy">
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];


  return (
    <Card title={<Title level={4}>Quản lý thẻ bài viết</Title>} extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Thêm thẻ</Button>}>
      <Table
        columns={columns}
        dataSource={tags}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingTag ? 'Sửa thẻ' : 'Thêm thẻ mới'}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => setIsModalVisible(false)}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="name"
            label="Tên thẻ"
            rules={[{ required: true, message: 'Vui lòng nhập tên thẻ!' }]}
          >
            <Input placeholder="Nhập tên thẻ (VD: React, TypeScript...)" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AdminTags;
