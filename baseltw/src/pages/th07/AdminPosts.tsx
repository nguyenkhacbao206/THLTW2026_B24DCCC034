import React, { useState } from 'react';
import { Card, Table, Button, Space, Modal, Form, Input, Select, Tag, Popconfirm, message, Typography, Badge } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { TH07, TH07ModelType } from '@/models/th07';
import type { ColumnsType } from 'antd/lib/table';
import moment from 'moment';

const { Title } = Typography;
const { Option } = Select;

const AdminPosts: React.FC = () => {
  const { posts, tags, setPosts } = useModel('th07' as any) as unknown as TH07ModelType;
  const [isModalVisible, setIsModalVisible] = useState(false);

  const [editingPost, setEditingPost] = useState<TH07.Post | null>(null);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all');
  const [form] = Form.useForm();

  const handleAdd = () => {
    setEditingPost(null);
    form.resetFields();
    form.setFieldsValue({ status: 'published', author: 'Nguyễn Khắc Bảo' });
    setIsModalVisible(true);
  };

  const handleEdit = (post: TH07.Post) => {
    setEditingPost(post);
    form.setFieldsValue(post);
    setIsModalVisible(true);
  };

  const handleDelete = (id: string) => {
    const newPosts = posts.filter((p: TH07.Post) => p.id !== id);
    setPosts(newPosts);
    message.success('Đã xóa bài viết thành công!');
  };

  const handleModalOk = () => {
    form.validateFields().then((values: any) => {
      if (editingPost) {
        const newPosts = posts.map((p: TH07.Post) => (p.id === editingPost.id ? { ...p, ...values } : p));
        setPosts(newPosts);
        message.success('Đã cập nhật bài viết thành công!');
      } else {
        const newPost: TH07.Post = {
          ...values,
          id: Date.now().toString(),
          views: 0,
          createdAt: new Date().toISOString(),
        };
        setPosts([newPost, ...posts]);
        message.success('Đã thêm bài viết mới thành công!');
      }
      setIsModalVisible(false);
    });
  };

  const filteredPosts = posts.filter((p: TH07.Post) => {
    const matchesSearch = p.title.toLowerCase().includes(searchText.toLowerCase());
    const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const columns: ColumnsType<TH07.Post> = [
    {
      title: 'Tiêu đề',
      dataIndex: 'title',
      key: 'title',
      width: '30%',
      render: (text: string) => <Typography.Text strong>{text}</Typography.Text>,
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status: TH07.Post['status']) => (
        <Badge
          status={status === 'published' ? 'success' : 'default'}
          text={status === 'published' ? 'Đã đăng' : 'Nháp'}
        />
      ),
    },
    {
      title: 'Thẻ',
      dataIndex: 'tags',
      key: 'tags',
      render: (tagIds: string[]) => (
        <>
          {tagIds.map(id => {
            const tag = tags.find((t: TH07.Tag) => t.id === id);
            return tag ? <Tag key={id} color="blue">{tag.name}</Tag> : null;
          })}
        </>
      ),
    },
    {
      title: 'Lượt xem',
      dataIndex: 'views',
      key: 'views',
      sorter: (a, b) => (a.views || 0) - (b.views || 0),
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => moment(date).format('DD/MM/YYYY HH:mm'),
      sorter: (a, b) => moment(a.createdAt).valueOf() - moment(b.createdAt).valueOf(),
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record) => (
        <Space size="middle">
          <Button icon={<EditOutlined />} onClick={() => handleEdit(record)} />
          <Popconfirm title="Xác nhận xóa bài viết?" onConfirm={() => handleDelete(record.id)}>
            <Button icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      title={<Title level={4}>Quản lý bài viết</Title>}
      extra={<Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>Viết bài mới</Button>}
    >
      <div style={{ marginBottom: 16, display: 'flex', gap: 16 }}>
        <Input
          placeholder="Tìm kiếm theo tiêu đề..."
          prefix={<SearchOutlined />}
          style={{ width: 300 }}
          onChange={e => setSearchText(e.target.value)}
        />
        <Select defaultValue="all" style={{ width: 150 }} onChange={(val: any) => setStatusFilter(val)}>
          <Option value="all">Tất cả trạng thái</Option>
          <Option value="published">Đã đăng</Option>
          <Option value="draft">Nháp</Option>
        </Select>
      </div>

      <Table
        columns={columns}
        dataSource={filteredPosts}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingPost ? 'Chỉnh sửa bài viết' : 'Thêm bài viết mới'}
        visible={isModalVisible}
        onOk={handleModalOk}
        onCancel={() => setIsModalVisible(false)}
        width={800}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, message: 'Vui lòng nhập tiêu đề!' }]}>
            <Input placeholder="Nhập tiêu đề bài viết" onChange={(e) => {
              if (!editingPost) {
                const slug = e.target.value.toLowerCase().trim()
                  .replace(/[^\w\s-]/g, '')
                  .replace(/[\s_-]+/g, '-')
                  .replace(/^-+|-+$/g, '');
                form.setFieldsValue({ slug });
              }
            }} />
          </Form.Item>
          <Form.Item name="slug" label="Slug" rules={[{ required: true, message: 'Vui lòng nhập slug!' }]}>
            <Input placeholder="duong-dan-bai-viet" />
          </Form.Item>
          <Form.Item name="summary" label="Tóm tắt" rules={[{ required: true, message: 'Vui lòng nhập tóm tắt!' }]}>
            <Input.TextArea rows={2} placeholder="Mô tả ngắn gọn về bài viết" />
          </Form.Item>
          <Form.Item name="content" label="Nội dung (Markdown)" rules={[{ required: true, message: 'Vui lòng nhập nội dung!' }]}>
            <Input.TextArea rows={10} placeholder="Nhập nội dung bài viết bằng Markdown" />
          </Form.Item>
          <Form.Item name="thumbnail" label="URL Ảnh đại diện" rules={[{ required: true, message: 'Vui lòng nhập URL ảnh!' }]}>
            <Input placeholder="https://example.com/image.png" />
          </Form.Item>
          <Form.Item name="tags" label="Thẻ bài viết" rules={[{ required: true, message: 'Vui lòng chọn ít nhất 1 thẻ!' }]}>
            <Select mode="multiple" placeholder="Chọn thẻ">
              {tags.map((tag: TH07.Tag) => (
                <Option key={tag.id} value={tag.id}>{tag.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="status" label="Trạng thái" rules={[{ required: true }]}>
            <Select>
              <Option value="published">Đã đăng</Option>
              <Option value="draft">Nháp</Option>
            </Select>
          </Form.Item>
          <Form.Item name="author" label="Tác giả" rules={[{ required: true }]}>
            <Input placeholder="Tên tác giả" />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default AdminPosts;
