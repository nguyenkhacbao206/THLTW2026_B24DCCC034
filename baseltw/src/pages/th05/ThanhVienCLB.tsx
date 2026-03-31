import {
  Button,
  Table,
  Select,
  Modal,
  Tag,
  message,
  Tooltip,
} from 'antd';
import { SwapOutlined, SearchOutlined } from '@ant-design/icons';
import { useModel } from 'umi';
import { useState, useEffect } from 'react';
import { TH05 } from '../../models/th05';

const { Option } = Select;

const ThanhVienCLBComponent = () => {
  const { clubs, registrations, saveRegistrations, getData } = useModel('th05' as any);
  const [filterClubId, setFilterClubId] = useState<string>('all');
  const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
  const [changeClubModal, setChangeClubModal] = useState(false);
  const [targetClubId, setTargetClubId] = useState<string | undefined>(undefined);

  useEffect(() => {
    getData();
  }, []);

  const approvedMembers = (registrations as TH05.Registration[]).filter(
    (r) => r.status === 'approved',
  );

  const filtered =
    filterClubId === 'all'
      ? approvedMembers
      : approvedMembers.filter((r) => r.clubId === filterClubId);

  const getClubName = (clubId: string) =>
    (clubs as TH05.Club[]).find((c) => c.id === clubId)?.name || clubId;

  const handleChangeClub = () => {
    if (!targetClubId) {
      message.error('Vui lòng chọn câu lạc bộ muốn chuyển đến');
      return;
    }
    const newData = (registrations as TH05.Registration[]).map((r) =>
      selectedRowKeys.includes(r.id) ? { ...r, clubId: targetClubId } : r,
    );
    saveRegistrations(newData);
    message.success(
      `Đã chuyển ${selectedRowKeys.length} thành viên sang ${getClubName(targetClubId)}!`,
    );
    setSelectedRowKeys([]);
    setChangeClubModal(false);
    setTargetClubId(undefined);
  };

  const columns = [
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      key: 'fullName',
      sorter: (a: TH05.Registration, b: TH05.Registration) =>
        a.fullName.localeCompare(b.fullName),
    },
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'SĐT', dataIndex: 'phone', key: 'phone' },
    {
      title: 'Giới tính',
      dataIndex: 'gender',
      key: 'gender',
      render: (g: string) => (g === 'male' ? 'Nam' : g === 'female' ? 'Nữ' : 'Khác'),
    },
    { title: 'Địa chỉ', dataIndex: 'address', key: 'address' },
    { title: 'Sở trường', dataIndex: 'skills', key: 'skills' },
    {
      title: 'Câu lạc bộ',
      dataIndex: 'clubId',
      key: 'clubId',
      render: (id: string) => <Tag color="blue">{getClubName(id)}</Tag>,
      sorter: (a: TH05.Registration, b: TH05.Registration) =>
        getClubName(a.clubId).localeCompare(getClubName(b.clubId)),
    },
  ];

  return (
    <>
      <div style={{ marginBottom: 12, display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <span style={{ fontWeight: 500 }}>Lọc theo CLB:</span>
        <Select
          value={filterClubId}
          onChange={setFilterClubId}
          style={{ width: 240 }}
          suffixIcon={<SearchOutlined />}
        >
          <Option value="all">Tất cả câu lạc bộ</Option>
          {(clubs as TH05.Club[]).map((c) => (
            <Option key={c.id} value={c.id}>
              {c.name}
            </Option>
          ))}
        </Select>

        {selectedRowKeys.length > 0 && (
          <Tooltip title="Chuyển CLB cho các thành viên đã chọn">
            <Button
              icon={<SwapOutlined />}
              type="primary"
              onClick={() => {
                setTargetClubId(undefined);
                setChangeClubModal(true);
              }}
            >
              Đổi CLB ({selectedRowKeys.length} thành viên)
            </Button>
          </Tooltip>
        )}

        <span style={{ marginLeft: 'auto', color: '#888' }}>
          Tổng: <strong>{filtered.length}</strong> thành viên
        </span>
      </div>

      <Table
        dataSource={filtered}
        columns={columns}
        rowKey="id"
        pagination={{ pageSize: 10 }}
        rowSelection={{
          selectedRowKeys,
          onChange: (keys) => setSelectedRowKeys(keys as string[]),
        }}
      />

      {/* Change Club Modal */}
      <Modal
        title={`Chuyển CLB cho ${selectedRowKeys.length} thành viên`}
        visible={changeClubModal}
        onOk={handleChangeClub}
        onCancel={() => setChangeClubModal(false)}
        okText="Xác nhận chuyển"
        cancelText="Hủy"
      >
        <p>
          Bạn đang chuyển <strong>{selectedRowKeys.length}</strong> thành viên sang câu lạc bộ mới.
        </p>
        <p>Chọn câu lạc bộ muốn chuyển đến:</p>
        <Select
          style={{ width: '100%' }}
          placeholder="Chọn câu lạc bộ..."
          value={targetClubId}
          onChange={setTargetClubId}
        >
          {(clubs as TH05.Club[]).map((c) => (
            <Option key={c.id} value={c.id}>
              {c.name}
            </Option>
          ))}
        </Select>
      </Modal>
    </>
  );
};

export default ThanhVienCLBComponent;
