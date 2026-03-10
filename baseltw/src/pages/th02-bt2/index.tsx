import React, { useState, useEffect } from 'react';
import { Tabs, Card, Table, Button, Modal, Form, Space, Tag, message, Typography } from 'antd';
import { PlusOutlined, DeleteOutlined, EditOutlined, FileSearchOutlined, SettingOutlined } from '@ant-design/icons';
import { KnowledgeBlock, Subject, Question, ExamStructure, Exam, ModalType } from './types';
import FormModal from './components/FormModal';

const { TabPane } = Tabs;
const { Title } = Typography;

const QuestionBank: React.FC = () => {
	// State
	const [blocks, setBlocks] = useState<KnowledgeBlock[]>([]);
	const [subjects, setSubjects] = useState<Subject[]>([]);
	const [questions, setQuestions] = useState<Question[]>([]);
	const [structures, setStructures] = useState<ExamStructure[]>([]);
	const [exams, setExams] = useState<Exam[]>([]);

	// Modals
	const [isModalVisible, setIsModalVisible] = useState(false);
	const [modalType, setModalType] = useState<ModalType>(null);
	const [editingItem, setEditingItem] = useState<any>(null);
	const [viewingExam, setViewingExam] = useState<Exam | null>(null);

	const [form] = Form.useForm();

	// Load mock data or local storage
	useEffect(() => {
		const savedBlocks = localStorage.getItem('qb_blocks');
		const savedSubjects = localStorage.getItem('qb_subjects');
		const savedQuestions = localStorage.getItem('qb_questions');
		const savedStructures = localStorage.getItem('qb_structures');
		const savedExams = localStorage.getItem('qb_exams');

		if (savedBlocks) setBlocks(JSON.parse(savedBlocks));
		if (savedSubjects) setSubjects(JSON.parse(savedSubjects));
		if (savedQuestions) setQuestions(JSON.parse(savedQuestions));
		if (savedStructures) setStructures(JSON.parse(savedStructures));
		if (savedExams) setExams(JSON.parse(savedExams));
	}, []);

	// Save to local storage
	const saveData = (key: string, data: any) => {
		localStorage.setItem(key, JSON.stringify(data));
	};

	// Handlers
	const handleAdd = (type: ModalType) => {
		setModalType(type);
		setEditingItem(null);
		form.resetFields();
		setIsModalVisible(true);
	};

	const handleEdit = (type: ModalType, item: any) => {
		setModalType(type);
		setEditingItem(item);
		form.setFieldsValue(item);
		setIsModalVisible(true);
	};

	const handleDelete = (type: string, id: string) => {
		Modal.confirm({
			title: 'Bạn có chắc chắn muốn xóa?',
			onOk: () => {
				if (type === 'block') {
					const newBlocks = blocks.filter(b => b.id !== id);
					setBlocks(newBlocks);
					saveData('qb_blocks', newBlocks);
				} else if (type === 'subject') {
					const newSubjects = subjects.filter(s => s.code !== id);
					setSubjects(newSubjects);
					saveData('qb_subjects', newSubjects);
				} else if (type === 'question') {
					const newQuestions = questions.filter(q => q.id !== id);
					setQuestions(newQuestions);
					saveData('qb_questions', newQuestions);
				} else if (type === 'structure') {
					const newStructures = structures.filter(s => s.id !== id);
					setStructures(newStructures);
					saveData('qb_structures', newStructures);
				}
				message.success('Xóa thành công');
			}
		});
	};

	const onFinish = (values: any) => {
		if (modalType === 'block') {
			let newBlocks;
			if (editingItem) {
				newBlocks = blocks.map(b => b.id === editingItem.id ? { ...values, id: b.id } : b);
			} else {
				newBlocks = [...blocks, { ...values, id: Date.now().toString() }];
			}
			setBlocks(newBlocks);
			saveData('qb_blocks', newBlocks);
		} else if (modalType === 'subject') {
			let newSubjects;
			if (editingItem) {
				newSubjects = subjects.map(s => s.code === editingItem.code ? { ...values } : s);
			} else {
				newSubjects = [...subjects, values];
			}
			setSubjects(newSubjects);
			saveData('qb_subjects', newSubjects);
		} else if (modalType === 'question') {
			let newQuestions;
			if (editingItem) {
				newQuestions = questions.map(q => q.id === editingItem.id ? { ...values, id: q.id } : q);
			} else {
				newQuestions = [...questions, { ...values, id: Date.now().toString() }];
			}
			setQuestions(newQuestions);
			saveData('qb_questions', newQuestions);
		} else if (modalType === 'structure') {
			let newStructures;
			if (editingItem) {
				newStructures = structures.map(s => s.id === editingItem.id ? { ...values, id: s.id } : s);
			} else {
				newStructures = [...structures, { ...values, id: Date.now().toString() }];
			}
			setStructures(newStructures);
			saveData('qb_structures', newStructures);
		}
		setIsModalVisible(false);
		message.success('Thao tác thành công');
	};

	const generateExam = (structure: ExamStructure) => {
		const examQuestions: Question[] = [];
		let error = false;

		structure.items.forEach(item => {
			const pool = questions.filter(q =>
				q.subjectCode === structure.subjectCode &&
				q.difficulty === item.difficulty &&
				q.knowledgeBlockId === item.knowledgeBlockId
			);

			if (pool.length < item.count) {
				error = true;
				message.error(`Không đủ câu hỏi: ${item.difficulty} - ${blocks.find(b => b.id === item.knowledgeBlockId)?.name}. (Yêu cầu: ${item.count}, Hiện có: ${pool.length})`);
			} else {
				const shuffled = [...pool].sort(() => 0.5 - Math.random());
				examQuestions.push(...shuffled.slice(0, item.count));
			}
		});

		if (!error) {
			const newExam: Exam = {
				id: Date.now().toString(),
				name: `Đề thi ${structure.name} - ${new Date().toLocaleDateString()}`,
				subjectCode: structure.subjectCode,
				questions: examQuestions,
				createdAt: new Date().toLocaleString()
			};
			const newExams = [newExam, ...exams];
			setExams(newExams);
			saveData('qb_exams', newExams);
			message.success('Tạo đề thi thành công!');
		}
	};

	// Columns
	const blockColumns = [
		{ title: 'Tên khối kiến thức', dataIndex: 'name', key: 'name' },
		{
			title: 'Thao tác', key: 'action', render: (text: any, record: any) => (
				<Space>
					<Button icon={<EditOutlined />} onClick={() => handleEdit('block', record)} />
					<Button icon={<DeleteOutlined />} danger onClick={() => handleDelete('block', record.id)} />
				</Space>
			)
		},
	];

	const subjectColumns = [
		{ title: 'Mã môn', dataIndex: 'code', key: 'code' },
		{ title: 'Tên môn', dataIndex: 'name', key: 'name' },
		{ title: 'Số tín chỉ', dataIndex: 'credits', key: 'credits' },
		{
			title: 'Thao tác', key: 'action', render: (text: any, record: any) => (
				<Space>
					<Button icon={<EditOutlined />} onClick={() => handleEdit('subject', record)} />
					<Button icon={<DeleteOutlined />} danger onClick={() => handleDelete('subject', record.code)} />
				</Space>
			)
		},
	];

	const questionColumns = [
		{
			title: 'Môn học', dataIndex: 'subjectCode', key: 'subjectCode',
			render: (code: string) => subjects.find(s => s.code === code)?.name || code
		},
		{ title: 'Nội dung', dataIndex: 'content', key: 'content', ellipsis: true },
		{
			title: 'Mức độ', dataIndex: 'difficulty', key: 'difficulty',
			render: (diff: 'Dễ' | 'Trung bình' | 'Khó' | 'Rất khó') => {
				const colors = { 'Dễ': 'green', 'Trung bình': 'blue', 'Khó': 'orange', 'Rất khó': 'red' };
				return <Tag color={colors[diff]}>{diff}</Tag>;
			}
		},
		{
			title: 'Khối kiến thức', dataIndex: 'knowledgeBlockId', key: 'knowledgeBlockId',
			render: (id: string) => blocks.find(b => b.id === id)?.name || id
		},
		{
			title: 'Thao tác', key: 'action', render: (text: any, record: any) => (
				<Space>
					<Button icon={<EditOutlined />} onClick={() => handleEdit('question', record)} />
					<Button icon={<DeleteOutlined />} danger onClick={() => handleDelete('question', record.id)} />
				</Space>
			)
		},
	];

	const structureColumns = [
		{ title: 'Tên cấu trúc', dataIndex: 'name', key: 'name' },
		{
			title: 'Môn học', dataIndex: 'subjectCode', key: 'subjectCode',
			render: (code: string) => subjects.find(s => s.code === code)?.name || code
		},
		{
			title: 'Thao tác', key: 'action', render: (text: any, record: any) => (
				<Space>
					<Button type="primary" icon={<SettingOutlined />} onClick={() => generateExam(record)}>Tạo đề</Button>
					<Button icon={<EditOutlined />} onClick={() => handleEdit('structure', record)} />
					<Button icon={<DeleteOutlined />} danger onClick={() => handleDelete('structure', record.id)} />
				</Space>
			)
		},
	];

	const examColumns = [
		{ title: 'Tên đề thi', dataIndex: 'name', key: 'name' },
		{
			title: 'Môn học', dataIndex: 'subjectCode', key: 'subjectCode',
			render: (code: string) => subjects.find(s => s.code === code)?.name || code
		},
		{ title: 'Ngày tạo', dataIndex: 'createdAt', key: 'createdAt' },
		{
			title: 'Thao tác', key: 'action', render: (text: any, record: any) => (
				<Space>
					<Button icon={<FileSearchOutlined />} onClick={() => { setViewingExam(record); setIsModalVisible(true); setModalType('viewExam'); }}>Xem</Button>
					<Button icon={<DeleteOutlined />} danger onClick={() => {
						const newExams = exams.filter(e => e.id !== record.id);
						setExams(newExams);
						saveData('qb_exams', newExams);
					}} />
				</Space>
			)
		},
	];

	return (
		<div style={{ padding: '24px' }}>
			<Card title={<Title level={3}>Quản lý ngân hàng câu hỏi & đề thi</Title>}>
				<Tabs defaultActiveKey="1">
					<TabPane tab="Khối kiến thức" key="1">
						<Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('block')} style={{ marginBottom: 16 }}>Thêm khối kiến thức</Button>
						<Table dataSource={blocks} columns={blockColumns} rowKey="id" />
					</TabPane>

					<TabPane tab="Môn học" key="2">
						<Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('subject')} style={{ marginBottom: 16 }}>Thêm môn học</Button>
						<Table dataSource={subjects} columns={subjectColumns} rowKey="code" />
					</TabPane>

					<TabPane tab="Câu hỏi" key="3">
						<Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('question')} style={{ marginBottom: 16 }}>Thêm câu hỏi</Button>
						<Table dataSource={questions} columns={questionColumns} rowKey="id" />
					</TabPane>

					<TabPane tab="Cấu trúc đề thi" key="4">
						<Button type="primary" icon={<PlusOutlined />} onClick={() => handleAdd('structure')} style={{ marginBottom: 16 }}>Thêm cấu trúc đề</Button>
						<Table dataSource={structures} columns={structureColumns} rowKey="id" />
					</TabPane>

					<TabPane tab="Đề thi đã tạo" key="5">
						<Table dataSource={exams} columns={examColumns} rowKey="id" />
					</TabPane>
				</Tabs>
			</Card>

			<FormModal
				visible={isModalVisible}
				modalType={modalType}
				editingItem={editingItem}
				onCancel={() => setIsModalVisible(false)}
				onFinish={onFinish}
				form={form}
				blocks={blocks}
				subjects={subjects}
				viewingExam={viewingExam}
			/>
		</div>
	);
};

export default QuestionBank;
