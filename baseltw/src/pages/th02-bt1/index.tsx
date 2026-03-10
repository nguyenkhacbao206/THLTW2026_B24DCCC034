import React, { useState } from 'react';
import { Card, Button, Row, Col, Typography, Table, Tag, Space } from 'antd';
import { ShoppingOutlined, BorderOutlined, ScissorOutlined, HistoryOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

interface GameHistory {
	key: number;
	playerChoice: string;
	computerChoice: string;
	result: 'Thắng' | 'Thua' | 'Hòa';
	time: string;
}

const OanTuTi: React.FC = () => {
	const [history, setHistory] = useState<GameHistory[]>([]);
	const [playerChoice, setPlayerChoice] = useState<string | null>(null);
	const [computerChoice, setComputerChoice] = useState<string | null>(null);
	const [result, setResult] = useState<'Thắng' | 'Thua' | 'Hòa' | null>(null);

	const choices = [
		{ name: 'Kéo', icon: <span style={{ fontSize: '24px' }}>✌️</span> },
		{ name: 'Búa', icon: <span style={{ fontSize: '24px' }}>✊</span> },
		{ name: 'Bao', icon: <span style={{ fontSize: '24px' }}>✋</span> },
	];

	const play = (choiceName: string) => {
		const computerIdx = Math.floor(Math.random() * 3);
		const computerRes = choices[computerIdx].name;

		setPlayerChoice(choiceName);
		setComputerChoice(computerRes);

		let gameResult: 'Thắng' | 'Thua' | 'Hòa';

		if (choiceName === computerRes) {
			gameResult = 'Hòa';
		} else if (
			(choiceName === 'Kéo' && computerRes === 'Bao') ||
			(choiceName === 'Búa' && computerRes === 'Kéo') ||
			(choiceName === 'Bao' && computerRes === 'Búa')
		) {
			gameResult = 'Thắng';
		} else {
			gameResult = 'Thua';
		}

		setResult(gameResult);

		const newHistory: GameHistory = {
			key: Date.now(),
			playerChoice: choiceName,
			computerChoice: computerRes,
			result: gameResult,
			time: new Date().toLocaleTimeString(),
		};

		setHistory([newHistory, ...history]);
	};

	const columns = [
		{
			title: 'Lần đấu',
			dataIndex: 'time',
			key: 'time',
		},
		{
			title: 'Người chơi',
			dataIndex: 'playerChoice',
			key: 'playerChoice',
			render: (text: string) => <Tag color="blue">{text}</Tag>,
		},
		{
			title: 'Máy tính',
			dataIndex: 'computerChoice',
			key: 'computerChoice',
			render: (text: string) => <Tag color="orange">{text}</Tag>,
		},
		{
			title: 'Kết quả',
			dataIndex: 'result',
			key: 'result',
			render: (result: string) => {
				let color = 'default';
				if (result === 'Thắng') color = 'green';
				if (result === 'Thua') color = 'red';
				if (result === 'Hòa') color = 'gold';
				return <Tag color={color}>{result}</Tag>;
			},
		},
	];

	return (
		<div style={{ padding: '24px', maxWidth: '800px', margin: '0 auto' }}>
			<Card title={<Title level={2} style={{ textAlign: 'center', margin: 0 }}>Trò chơi Oẳn Tù Tì</Title>} bordered={false} shadow-sm="true">
				<Row gutter={[16, 16]} justify="center">
					{choices.map((item) => (
						<Col key={item.name}>
							<Button
								type="primary"
								size="large"
								icon={item.icon}
								onClick={() => play(item.name)}
								style={{ height: '80px', width: '100px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}
							>
								{item.name}
							</Button>
						</Col>
					))}
				</Row>

				{result && (
					<div style={{ marginTop: '30px', textAlign: 'center', padding: '20px', backgroundColor: '#f0f2f5', borderRadius: '8px' }}>
						<Row justify="space-around" align="middle">
							<Col>
								<Text strong>Bạn chọn:</Text>
								<div style={{ fontSize: '20px', fontWeight: 'bold', color: '#1890ff' }}>{playerChoice}</div>
							</Col>
							<Col>
								<Title level={3} style={{ margin: 0 }}>VS</Title>
							</Col>
							<Col>
								<Text strong>Máy tính chọn:</Text>
								<div style={{ fontSize: '20px', fontWeight: 'bold', color: '#fa8c16' }}>{computerChoice}</div>
							</Col>
						</Row>
						<div style={{ marginTop: '20px' }}>
							<Title level={2} type={result === 'Thắng' ? 'success' : result === 'Thua' ? 'danger' : 'warning'}>
								{result === 'Thắng' ? 'BẠN THẮNG! 🎉' : result === 'Thua' ? 'BẠN THUA! 😢' : 'HÒA RỒI! 🤝'}
							</Title>
						</div>
					</div>
				)}
			</Card>

			<Card
				title={<Space><HistoryOutlined /> Lịch sử đấu</Space>}
				style={{ marginTop: '24px' }}
				bordered={false}
			>
				<Table
					dataSource={history}
					columns={columns}
					pagination={{ pageSize: 5 }}
					size="middle"
				/>
			</Card>
		</div>
	);
};

export default OanTuTi;
