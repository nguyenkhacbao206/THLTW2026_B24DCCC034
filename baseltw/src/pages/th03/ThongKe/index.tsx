import { Card, Col, Row, Statistic } from 'antd';
import { useModel } from 'umi';
import { useEffect, useState } from 'react';
import Chart from 'react-apexcharts';
import { CalendarOutlined, DollarOutlined, UserOutlined, AppstoreOutlined } from '@ant-design/icons';
import moment from 'moment';

const Statistics = () => {
    const { lichHen, dichVu, nhanVien, getData } = useModel('lichHen');

    useEffect(() => {
        getData();
    }, []);

    const completedAppointments = lichHen.filter(l => l.trangThai === 'COMPLETED');

    // Total Revenue
    const totalRevenue = completedAppointments.reduce((sum, l) => {
        const service = dichVu.find(d => d.id === l.dichVuId);
        return sum + (service?.gia || 0);
    }, 0);

    // Appointments per day (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => moment().subtract(i, 'days').format('YYYY-MM-DD')).reverse();
    const appointmentsPerDay = last7Days.map(date => ({
        x: date,
        y: lichHen.filter(l => l.ngay === date).length
    }));

    // Revenue by Service
    const revenueByService = dichVu.map(dv => {
        const revenue = completedAppointments
            .filter(l => l.dichVuId === dv.id)
            .reduce((sum, l) => sum + dv.gia, 0);
        return { name: dv.tenDichVu, value: revenue };
    }).filter(item => item.value > 0);

    // Revenue by Staff
    const revenueByStaff = nhanVien.map(nv => {
        const revenue = completedAppointments
            .filter(l => l.nhanVienId === nv.id)
            .reduce((sum, l) => {
                const service = dichVu.find(d => d.id === l.dichVuId);
                return sum + (service?.gia || 0);
            }, 0);
        return { name: nv.hoTen, value: revenue };
    }).filter(item => item.value > 0);

    return (
        <div>
            <Row gutter={[16, 16]}>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Tổng lịch hẹn"
                            value={lichHen.length}
                            prefix={<CalendarOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Tổng doanh thu"
                            value={totalRevenue}
                            precision={0}
                            suffix="VNĐ"
                            prefix={<DollarOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Nhân viên"
                            value={nhanVien.length}
                            prefix={<UserOutlined />}
                        />
                    </Card>
                </Col>
                <Col span={6}>
                    <Card>
                        <Statistic
                            title="Dịch vụ"
                            value={dichVu.length}
                            prefix={<AppstoreOutlined />}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={12}>
                    <Card title="Số lượng lịch hẹn (7 ngày gần đây)">
                        <Chart
                            options={{
                                chart: { id: 'appointments-bar' },
                                xaxis: { categories: last7Days }
                            }}
                            series={[{ name: 'Lịch hẹn', data: appointmentsPerDay.map(d => d.y) }]}
                            type="bar"
                            height={300}
                        />
                    </Card>
                </Col>
                <Col span={12}>
                    <Card title="Doanh thu theo dịch vụ">
                        <Chart
                            options={{
                                labels: revenueByService.map(r => r.name),
                                legend: { position: 'bottom' }
                            }}
                            series={revenueByService.map(r => r.value)}
                            type="pie"
                            height={300}
                        />
                    </Card>
                </Col>
            </Row>

            <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
                <Col span={24}>
                    <Card title="Doanh thu theo nhân viên">
                        <Chart
                            options={{
                                chart: { id: 'revenue-staff-bar' },
                                xaxis: { categories: revenueByStaff.map(r => r.name) },
                                plotOptions: { bar: { horizontal: true } }
                            }}
                            series={[{ name: 'Doanh thu', data: revenueByStaff.map(r => r.value) }]}
                            type="bar"
                            height={300}
                        />
                    </Card>
                </Col>
            </Row>
        </div>
    );
};

export default Statistics;
