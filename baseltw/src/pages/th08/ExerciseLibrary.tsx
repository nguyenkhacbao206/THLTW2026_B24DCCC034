import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Input, Select, Tag, Button, Modal, Form, Typography, Space, Popconfirm, message } from 'antd';
import { SearchOutlined, PlusOutlined, InfoCircleOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';

const { Meta } = Card;
const { Option } = Select;
const { Title, Paragraph, Text } = Typography;

const ExerciseLibrary: React.FC = () => {
  const [exercises, setExercises] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [editingExercise, setEditingExercise] = useState<any>(null);
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [form] = Form.useForm();

  // Filters
  const [searchText, setSearchText] = useState('');
  const [filterMuscle, setFilterMuscle] = useState<string | null>(null);
  const [filterDifficulty, setFilterDifficulty] = useState<string | null>(null);

  const defaultExercises = [
    {
      id: 1,
      name: 'Push-up (Hít đất)',
      muscle: 'Chest',
      difficulty: 'Dễ',
      calories: 300,
      description: 'Bài tập cơ bản giúp phát triển cơ ngực và bắp tay sau.',
      instructions: '1. Chống hai tay xuống sàn, rộng hơn vai.\n2. Giữ người thẳng từ đầu đến chân.\n3. Hạ người xuống cho đến khi ngực gần chạm sàn.\n4. Đẩy người trở lại vị trí ban đầu.'
    },
    {
      id: 2,
      name: 'Squat',
      muscle: 'Legs',
      difficulty: 'Trung bình',
      calories: 400,
      description: 'Vua của các bài tập chân và mông.',
      instructions: '1. Đứng thẳng, chân rộng bằng vai.\n2. Hạ hông xuống như đang ngồi ghế, giữ lưng thẳng.\n3. Xuống cho đến khi đùi song song với sàn.\n4. Đứng dậy về vị trí cũ.'
    },
    {
      id: 3,
      name: 'Plank',
      muscle: 'Core',
      difficulty: 'Dễ',
      calories: 200,
      description: 'Bài tập tuyệt vời cho cơ bụng và sự ổn định của lõi.',
      instructions: '1. Chống khuỷu tay và mũi chân xuống sàn.\n2. Giữ cơ thể thành một đường thẳng.\n3. Gồng cơ bụng và giữ nguyên tư thế càng lâu càng tốt.'
    },
    {
      id: 4,
      name: 'Pull-up (Hít xà)',
      muscle: 'Back',
      difficulty: 'Khó',
      calories: 500,
      description: 'Phát triển cơ xô và sức mạnh thân trên.',
      instructions: '1. Nắm thanh xà với lòng bàn tay hướng về phía trước.\n2. Kéo người lên cho đến khi cằm vượt qua thanh xà.\n3. Hạ người xuống có kiểm soát.'
    },
  ];

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('th08_exercises') || '[]');
    if (saved.length === 0) {
      localStorage.setItem('th08_exercises', JSON.stringify(defaultExercises));
      setExercises(defaultExercises);
    } else {
      setExercises(saved);
    }
  }, []);

  const saveToLocal = (data: any[]) => {
    localStorage.setItem('th08_exercises', JSON.stringify(data));
    setExercises(data);
  };

  const showModal = (exercise?: any) => {
    if (exercise) {
      setEditingExercise(exercise);
      form.setFieldsValue(exercise);
    } else {
      setEditingExercise(null);
      form.resetFields();
    }
    setIsModalVisible(true);
  };

  const handleSave = () => {
    form.validateFields().then(values => {
      const newExercise = {
        ...values,
        id: editingExercise ? editingExercise.id : Date.now(),
      };

      let newExercises;
      if (editingExercise) {
        newExercises = exercises.map(e => e.id === editingExercise.id ? newExercise : e);
        message.success('Đã cập nhật bài tập');
      } else {
        newExercises = [...exercises, newExercise];
        message.success('Đã thêm bài tập mới');
      }

      saveToLocal(newExercises);
      setIsModalVisible(false);
    });
  };

  const handleDelete = (id: number) => {
    const newExercises = exercises.filter(e => e.id !== id);
    saveToLocal(newExercises);
    message.success('Đã xóa bài tập');
  };

  const showDetail = (exercise: any) => {
    setSelectedExercise(exercise);
    setIsDetailVisible(true);
  };

  const filteredExercises = exercises.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(searchText.toLowerCase());
    const matchMuscle = !filterMuscle || item.muscle === filterMuscle;
    const matchDifficulty = !filterDifficulty || item.difficulty === filterDifficulty;
    return matchSearch && matchMuscle && matchDifficulty;
  });

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Dễ': return 'green';
      case 'Trung bình': return 'orange';
      case 'Khó': return 'red';
      default: return 'blue';
    }
  };

  return (
    <div style={{ marginTop: '24px' }}>
      <Row gutter={[16, 16]} style={{ marginBottom: '24px' }}>
        <Col xs={24} md={8}>
          <Input 
            placeholder="Tìm bài tập..." 
            prefix={<SearchOutlined />} 
            onChange={e => setSearchText(e.target.value)}
          />
        </Col>
        <Col xs={12} md={6}>
          <Select 
            placeholder="Nhóm cơ" 
            style={{ width: '100%' }} 
            allowClear 
            onChange={val => setFilterMuscle(val)}
          >
            <Option value="Chest">Chest (Ngực)</Option>
            <Option value="Back">Back (Lưng)</Option>
            <Option value="Legs">Legs (Chân)</Option>
            <Option value="Shoulders">Shoulders (Vai)</Option>
            <Option value="Arms">Arms (Tay)</Option>
            <Option value="Core">Core (Bụng)</Option>
            <Option value="Full Body">Full Body</Option>
          </Select>
        </Col>
        <Col xs={12} md={6}>
          <Select 
            placeholder="Độ khó" 
            style={{ width: '100%' }} 
            allowClear 
            onChange={val => setFilterDifficulty(val)}
          >
            <Option value="Dễ">Dễ</Option>
            <Option value="Trung bình">Trung bình</Option>
            <Option value="Khó">Khó</Option>
          </Select>
        </Col>
        <Col xs={24} md={4}>
          <Button type="primary" icon={<PlusOutlined />} block onClick={() => showModal()}>
            Thêm bài tập
          </Button>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {filteredExercises.map(ex => (
          <Col xs={24} sm={12} lg={8} key={ex.id}>
            <Card
              hoverable
              actions={[
                <InfoCircleOutlined key="info" onClick={() => showDetail(ex)} />,
                <EditOutlined key="edit" onClick={() => showModal(ex)} />,
                <Popconfirm title="Xóa bài tập này?" onConfirm={() => handleDelete(ex.id)}>
                  <DeleteOutlined key="delete" style={{ color: '#ff4d4f' }} />
                </Popconfirm>
              ]}
            >
              <Meta
                title={ex.name}
                description={
                  <div>
                    <div style={{ marginBottom: '8px' }}>
                      <Tag color="cyan">{ex.muscle}</Tag>
                      <Tag color={getDifficultyColor(ex.difficulty)}>{ex.difficulty}</Tag>
                    </div>
                    <Paragraph ellipsis={{ rows: 2 }}>{ex.description}</Paragraph>
                    <Text type="secondary">{ex.calories} kcal/giờ</Text>
                  </div>
                }
              />
            </Card>
          </Col>
        ))}
      </Row>

      {/* Modal Add/Edit */}
      <Modal
        title={editingExercise ? 'Sửa bài tập' : 'Thêm bài tập mới'}
        visible={isModalVisible}
        onOk={handleSave}
        onCancel={() => setIsModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="name" label="Tên bài tập" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item name="muscle" label="Nhóm cơ" rules={[{ required: true }]}>
                <Select>
                  <Option value="Chest">Chest</Option>
                  <Option value="Back">Back</Option>
                  <Option value="Legs">Legs</Option>
                  <Option value="Shoulders">Shoulders</Option>
                  <Option value="Arms">Arms</Option>
                  <Option value="Core">Core</Option>
                  <Option value="Full Body">Full Body</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="difficulty" label="Độ khó" rules={[{ required: true }]}>
                <Select>
                  <Option value="Dễ">Dễ</Option>
                  <Option value="Trung bình">Trung bình</Option>
                  <Option value="Khó">Khó</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="calories" label="Calo/giờ" rules={[{ required: true }]}>
                <Input type="number" />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="description" label="Mô tả ngắn">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="instructions" label="Hướng dẫn chi tiết">
            <Input.TextArea rows={5} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Detail */}
      <Modal
        title={selectedExercise?.name}
        visible={isDetailVisible}
        footer={[<Button key="close" onClick={() => setIsDetailVisible(false)}>Đóng</Button>]}
        onCancel={() => setIsDetailVisible(false)}
        width={700}
      >
        {selectedExercise && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <Tag color="cyan">{selectedExercise.muscle}</Tag>
              <Tag color={getDifficultyColor(selectedExercise.difficulty)}>{selectedExercise.difficulty}</Tag>
              <Tag color="orange">{selectedExercise.calories} kcal/giờ</Tag>
            </div>
            <Title level={5}>Mô tả</Title>
            <Paragraph>{selectedExercise.description}</Paragraph>
            <Title level={5}>Hướng dẫn thực hiện</Title>
            <Paragraph style={{ whiteSpace: 'pre-line' }}>
              {selectedExercise.instructions}
            </Paragraph>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ExerciseLibrary;
