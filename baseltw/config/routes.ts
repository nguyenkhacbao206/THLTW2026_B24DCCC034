export default [
	{
		path: '/user',
		layout: false,
		routes: [
			{
				path: '/user/login',
				layout: false,
				name: 'login',
				component: './user/Login',
			},
			{
				path: '/user',
				redirect: '/user/login',
			},
		],
	},

	///////////////////////////////////
	// DEFAULT MENU
	{
		path: '/dashboard',
		name: 'Dashboard',
		component: './TrangChu',
		icon: 'HomeOutlined',
	},
	{
		path: '/gioi-thieu',
		name: 'About',
		component: './TienIch/GioiThieu',
		hideInMenu: true,
	},
	{
		path: '/random-user',
		name: 'RandomUser',
		component: './RandomUser',
		icon: 'ArrowsAltOutlined',
	},
	{
		path: '/todo-list',
		name: 'TodoList',
		icon: 'OrderedListOutlined',
		component: './TodoList',
	},

	// THUC HANH 02
	{
	        path: '/th02',
	        name: 'Practice02',
	        icon: 'SolutionOutlined',
	        routes: [
	                {
	                        path: '/th02/bt1',
	                        name: 'GameRPS',
	                        component: './th02-bt1',
	                },
	                {
	                        path: '/th02/bt2',
	                        name: 'QuestionBank',
	                        component: './th02-bt2',
	                },
	        ],
	},

	// THUC HANH 04 - QUẢN LÝ VĂN BẰNG
	{
	        path: '/th04',
	        name: 'BTTH04-Quản Lý Văn Bằng',
	        icon: 'FileProtectOutlined',
	        component: './th04',
	},

	// THUC HANH 05 - QUẢN LÝ CÂU LẠC BỘ
	{
	        path: '/th05',
	        name: 'BTTH05-Quản Lý Câu Lạc Bộ',
	        icon: 'TrophyOutlined',
	        component: './th05',
	},

	// THUC HANH 06 - LẬP KẾ HOẠCH DU LỊCH
	{
	        path: '/th06',
	        name: 'BTTH06-Kế Hoạch Du Lịch',
	        icon: 'RocketOutlined',
	        component: './th06',
	},

	// DAT LICH HEN
	{
	        path: '/lich-hen',
	        name: 'BTTH03-Đặt Lịch Hẹn',
	        icon: 'CalendarOutlined',
	        routes: [
	                {
	                        path: '/lich-hen/nhan-vien',
	                        name: 'Nhân Viên',
	                        component: './th03/NhanVien',
	                },
	                {
	                        path: '/lich-hen/dich-vu',
	                        name: 'Dịch Vụ',
	                        component: './th03/DichVu',
	                },
	                {
	                        path: '/lich-hen/dat-lich',
	                        name: 'Đặt Lịch',
	                        component: './th03/DatLich',
	                },
	                {
	                        path: '/lich-hen/danh-gia',
	                        name: 'Đánh Giá',
	                        component: './th03/DanhGia',
	                },
	                {
	                        path: '/lich-hen/thong-ke',
	                        name: 'Thống Kê',
	                        component: './th03/ThongKe',
	                },
	        ],
	},
	// DANH MUC HE THONG

	// {
	// 	name: 'DanhMuc',
	// 	path: '/danh-muc',
	// 	icon: 'copy',
	// 	routes: [
	// 		{
	// 			name: 'ChucVu',
	// 			path: 'chuc-vu',
	// 			component: './DanhMuc/ChucVu',
	// 		},
	// 	],
	// },

	{
		path: '/notification',
		routes: [
			{
				path: './subscribe',
				exact: true,
				component: './ThongBao/Subscribe',
			},
			{
				path: './check',
				exact: true,
				component: './ThongBao/Check',
			},
			{
				path: './',
				exact: true,
				component: './ThongBao/NotifOneSignal',
			},
		],
		layout: false,
		hideInMenu: true,
	},
	{
		path: '/',
	},
	{
		path: '/403',
		component: './exception/403/403Page',
		layout: false,
	},
	{
		path: '/hold-on',
		component: './exception/DangCapNhat',
		layout: false,
	},
	{
		component: './exception/404',
	},
];
