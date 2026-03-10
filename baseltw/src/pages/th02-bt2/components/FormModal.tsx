import React from 'react';
import { Modal, Form, Input, Select, InputNumber, Divider, Space, List, Typography, Button } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { ModalType, KnowledgeBlock, Subject } from '../types';

const { Option } = Select;
const { Title, Text } = Typography;

interface FormModalProps {
	visible: boolean;
	modalType: ModalType;
	editingItem: any;
	onCancel: () => void;
	onFinish: (values: any) => void;
	form: any;
	blocks: KnowledgeBlock[];
	subjects: Subject[];
	viewingExam: any;
}

const FormModal: React.FC<FormModalProps> = ({
	visible,
	modalType,
	editingItem,
	onCancel,
	onFinish,
	form,
	blocks,
	subjects,
	viewingExam
}) => {
	const renderContent = () => {
		if (modalType === 'viewExam') {
			return (
				<div>
					<Title level={4}>{subjects.find(s => s.code === viewingExam?.subjectCode)?.name}</Title>
					<Text type="secondary">Ngày tạo: {viewingExam?.createdAt}</Text>
					<Divider />
					<List
						dataSource={viewingExam?.questions}
						renderItem={(item: any, index: number) => (
							<List.Item>
								<div>
									<Text strong>Câu {index + 1} ({item.difficulty}): </Text>
									<p>{item.content}</p>
								</div>
							</List.Item>
						)}
					/>
				</div>
			);
		}

		return (
			<Form form={form} layout="vertical" onFinish={onFinish}>
				{modalType === 'block' && (
					<Form.Item name="name" label="Tên khối kiến thức" rules={[{ required: true }]}>
						<Input />
					</Form.Item>
				)}

				{modalType === 'subject' && (
					<>
						<Form.Item name="code" label="Mã môn" rules={[{ required: true }]}>
							<Input disabled={!!editingItem} />
						</Form.Item>
						<Form.Item name="name" label="Tên môn" rules={[{ required: true }]}>
							<Input />
						</Form.Item>
						<Form.Item name="credits" label="Số tín chỉ" rules={[{ required: true }]}>
							<InputNumber min={1} style={{ width: '100%' }} />
						</Form.Item>
					</>
				)}

				{modalType === 'question' && (
					<>
						<Form.Item name="subjectCode" label="Môn học" rules={[{ required: true }]}>
							<Select>
								{subjects.map(s => <Option key={s.code} value={s.code}>{s.name}</Option>)}
							</Select>
						</Form.Item>
						<Form.Item name="knowledgeBlockId" label="Khối kiến thức" rules={[{ required: true }]}>
							<Select>
								{blocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
							</Select>
						</Form.Item>
						<Form.Item name="difficulty" label="Mức độ khó" rules={[{ required: true }]}>
							<Select>
								{['Dễ', 'Trung bình', 'Khó', 'Rất khó'].map(d => <Option key={d} value={d}>{d}</Option>)}
							</Select>
						</Form.Item>
						<Form.Item name="content" label="Nội dung câu hỏi" rules={[{ required: true }]}>
							<Input.TextArea rows={4} />
						</Form.Item>
					</>
				)}

				{modalType === 'structure' && (
					<>
						<Form.Item name="name" label="Tên cấu trúc" rules={[{ required: true }]}>
							<Input placeholder="VD: Đề thi cuối kỳ - Cơ bản" />
						</Form.Item>
						<Form.Item name="subjectCode" label="Môn học" rules={[{ required: true }]}>
							<Select>
								{subjects.map(s => <Option key={s.code} value={s.code}>{s.name}</Option>)}
							</Select>
						</Form.Item>
						<Divider orientation="left">Cấu trúc chi tiết</Divider>
						<Form.List name="items" initialValue={[{ count: 1 }]}>
							{(fields, { add, remove }) => (
								<>
									{fields.map(({ key, name, ...restField }) => (
										<Space key={key} style={{ display: 'flex', marginBottom: 8 }} align="baseline">
											<Form.Item
												{...restField}
												name={[name, 'knowledgeBlockId']}
												rules={[{ required: true, message: 'Thiếu khối kiến thức' }]}
											>
												<Select placeholder="Khối kiến thức" style={{ width: 150 }}>
													{blocks.map(b => <Option key={b.id} value={b.id}>{b.name}</Option>)}
												</Select>
											</Form.Item>
											<Form.Item
												{...restField}
												name={[name, 'difficulty']}
												rules={[{ required: true, message: 'Thiếu mức độ' }]}
											>
												<Select placeholder="Mức độ" style={{ width: 120 }}>
													{['Dễ', 'Trung bình', 'Khó', 'Rất khó'].map(d => <Option key={d} value={d}>{d}</Option>)}
												</Select>
											</Form.Item>
											<Form.Item
												{...restField}
												name={[name, 'count']}
												rules={[{ required: true, message: 'Thiếu số lượng' }]}
											>
												<InputNumber min={1} placeholder="Số lượng" />
											</Form.Item>
											<DeleteOutlined onClick={() => remove(name)} />
										</Space>
									))}
									<Form.Item>
										<Button type="dashed" onClick={() => add()} block icon={<PlusOutlined />}>
											Thêm tiêu chí
										</Button>
									</Form.Item>
								</>
							)}
						</Form.List>
					</>
				)}
			</Form>
		);
	};

	return (
		<Modal
			title={modalType === 'viewExam' ? viewingExam?.name : (editingItem ? 'Chỉnh sửa' : 'Thêm mới')}
			visible={visible}
			onCancel={onCancel}
			footer={modalType === 'viewExam' ? null : undefined}
			onOk={() => form.submit()}
			width={modalType === 'viewExam' || modalType === 'structure' ? 800 : 520}
			destroyOnClose
		>
			{renderContent()}
		</Modal>
	);
};

export default FormModal;
