
-- 1) Categories
CREATE TABLE Categories (
    CategoryID INTEGER PRIMARY KEY AUTOINCREMENT,
    CategoryName VARCHAR(100) NOT NULL,
    Description VARCHAR(255)
);

-- 2) MenuItems
CREATE TABLE MenuItems (
    MenuItemID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name VARCHAR(150) NOT NULL,
    Description VARCHAR(255),
    Price DECIMAL(10,2) NOT NULL,
    Image VARCHAR(255) NOT NULL,
    CategoryID INTEGER NOT NULL,
    FOREIGN KEY (CategoryID) REFERENCES Categories(CategoryID)
);

-- 3) Orders
CREATE TABLE Orders (
    OrderID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderTime DATETIME NOT NULL,
    TotalPrice DECIMAL(10,2) NOT NULL,
    OrderStatus VARCHAR(50) NOT NULL,
    TableID INTEGER NOT NULL,
    EmployeeID INTEGER NOT NULL,
    FOREIGN KEY (TableID) REFERENCES Tables(TableID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID)
);

-- 4) OrderDetails
CREATE TABLE OrderDetails (
    OrderDetailID INTEGER PRIMARY KEY AUTOINCREMENT,
    Quantity INTEGER NOT NULL,
    PricePerUnit DECIMAL(10,2) NOT NULL,
    ItemStatus VARCHAR(50) NOT NULL,
    OrderID INTEGER NOT NULL,
    MenuItemID INTEGER NOT NULL,
    FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
    FOREIGN KEY (MenuItemID) REFERENCES MenuItems(MenuItemID)
);

-- 5) Payments
CREATE TABLE Payments (
    PaymentID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderID INTEGER NOT NULL,
    EmployeeID INTEGER NOT NULL,
    Amount DECIMAL(10,2) NOT NULL,
    PaymentMethod VARCHAR(50) NOT NULL,
    PaymentTime DATETIME NOT NULL,
    FOREIGN KEY (OrderID) REFERENCES Orders(OrderID),
    FOREIGN KEY (EmployeeID) REFERENCES Employees(EmployeeID)
);


-- 6) Employees
CREATE TABLE Employees (
    EmployeeID INTEGER PRIMARY KEY AUTOINCREMENT,
    FirstName VARCHAR(100) NOT NULL,
    LastName VARCHAR(100) NOT NULL,
    Role VARCHAR(50) NOT NULL
);

-- 7) Tables
CREATE TABLE Tables (
    TableID INTEGER PRIMARY KEY AUTOINCREMENT,
    Capacity INTEGER NOT NULL,
    Status VARCHAR(50) NOT NULL
);

-- 8) CustomizationOptions
CREATE TABLE CustomizationOptions (
    CustomizationID INTEGER PRIMARY KEY AUTOINCREMENT,
    Name VARCHAR(100) NOT NULL,
    Description VARCHAR(255) NOT NULL,
    ExtraPrice DECIMAL(10,2) DEFAULT 0
);

-- 9) MenuItemCustomization
CREATE TABLE MenuItemCustomization (
    MenuItemID INTEGER NOT NULL,
    CustomizationID INTEGER NOT NULL,
    IsRequired BOOLEAN NOT NULL,
    PRIMARY KEY (MenuItemID, CustomizationID),
    FOREIGN KEY (MenuItemID) REFERENCES MenuItems(MenuItemID),
    FOREIGN KEY (CustomizationID) REFERENCES CustomizationOptions(CustomizationID)
);

-- 10) OrderDetailCustomizations
CREATE TABLE OrderDetailCustomizations (
    OrderDetailCustomizationID INTEGER PRIMARY KEY AUTOINCREMENT,
    OrderDetailID INTEGER NOT NULL,
    CustomizationID INTEGER NOT NULL,
    Value VARCHAR(100),
    FOREIGN KEY (OrderDetailID) REFERENCES OrderDetails(OrderDetailID),
    FOREIGN KEY (CustomizationID) REFERENCES CustomizationOptions(CustomizationID)
);

-- INSERT DATA


-- Categories
INSERT INTO Categories (CategoryID, CategoryName, Description) VALUES
(1, 'เนื้อสัตว์', 'หมวดหมู่สำหรับเนื้อสัตว์'),
(2, 'ผักสด', 'หมวดหมู่สำหรับผักสด'),
(3, 'อาหารทะเล', 'หมวดหมู่สำหรับอาหารทะเล'),
(4, 'เส้นและแป้ง', 'หมวดหมู่สำหรับเส้นและแป้ง'),
(5, 'ลูกชิ้นและของปั้น', 'หมวดหมู่สำหรับลูกชิ้นและของปั้น'),
(6, 'ของทานเล่น/ของทอด', 'หมวดหมู่สำหรับของทานเล่น/ของทอด'),
(7, 'ซอสและเครื่องเคียง', 'หมวดหมู่สำหรับซอสและเครื่องเคียง'),
(8, 'น้ำซุป', 'หมวดหมู่สำหรับน้ำซุป'),
(9, 'เครื่องดื่ม', 'หมวดหมู่สำหรับเครื่องดื่ม'),
(10, 'ของหวาน', 'หมวดหมู่สำหรับของหวาน');

-- MenuItems 
INSERT INTO MenuItems (MenuItemID, Name, Description, Price, Image, CategoryID) VALUES
(1, 'เนื้อวัวริบอาย', 'เนื้อวัวริบอายสไลซ์สด', 60, "รูป\เนื้อวัวสันคอ.png", 1),
(2, 'เนื้อวัวสันคอ', 'เนื้อวัวสันคอหั่นบาง', 50, "รูป\เนื้อวัวสันคอ.png", 1),
(3, 'หมูสามชั้นสไลซ์', 'หมูสามชั้นสไลซ์มันพอดี', 40, "รูป\หมูสามชั้นสไลซ์.jpg", 1),
(4, 'สันคอหมู', 'หมูสันคอสไลซ์', 42, "รูป\เนื้อวัวสันคอ.png", 1),
(5, 'เนื้อเสือร้องไห้', 'เนื้อเสือร้องไห้หั่นบาง', 60, "รูป\เนื้อเสือร้องไห้.webp", 1),
(6, 'เนื้อใบพาย', 'เนื้อใบพายหั่นบาง', 60, "รูป\เนื้อใบพาย.jpg", 1),
(7, 'เบคอนรมควัน', 'เบคอนรมควันสไลซ์บาง', 25, "รูป\เบคอนรมควัน.jpg", 1),
(8, 'ตับหมู', 'ตับหมูสด', 20, "รูป\ตับหมู.webp", 1),
(9, 'กุ้งเด้ง', 'กุ้งเด้งสดใหม่', 45, "รูป\กุ้งเด้ง.jpg", 3),
(10, 'ปลาหมึกหั่นแว่น', 'ปลาหมึกสดหั่นแว่น', 40, "รูป\ปลาหมึกหั่นแว่น.jpg", 3),
(11, 'หอยแมลงภู่', 'หอยแมลงภู่สด', 42, 'รูป\หอยแมลงภู่.webp', 3),
(12, 'ปลาหมึกกรอบ', 'ปลาหมึกกรอบหั่นชิ้น', 48, "รูป\ปลาหมึกกรอบ.jpg", 3),
(13, 'ปูอัด', 'ปูอัดชิ้นพอดีคำ', 30, "รูป\ปูอัด.jpg", 3),
(14, 'หอยเชลล์', 'หอยเชลล์สดตัวใหญ่', 45, "รูป\หอยเชลล์.webp", 3),
(15, 'ปลาหมึกไข่', 'ปลาหมึกไข่สด', 30, "รูป\ปลาหมึกไข่.jpg", 3),
(16, 'แมงกระพรุน', 'แมงกระพรุนสดสำหรับลวก', 25, "รูป\แมงกระพรุน.webp", 3),
(17, 'ผักกาดขาว', 'ผักกาดขาวสด', 12, "รูป\ผักกาดขาว.jpg", 2),
(18, 'คะน้า', 'คะน้าสด', 12, "รูป\คะน้า.jpg", 2),
(19, 'เห็ดเข็มทอง', 'เห็ดเข็มทองสด', 15, "รูป\เห็ดเข็มทอง.jpg", 2),
(20, 'เห็ดหอมสด', 'เห็ดหอมสด', 18, "รูป\เห็ดหอมสด.jpg", 2),
(21, 'ข้าวโพดอ่อน', 'ข้าวโพดอ่อนสด', 10, "รูป\ข้าวโพดอ่อน.jpg", 2),
(22, 'ฟักทองหั่นชิ้น', 'ฟักทองสดหั่นชิ้น', 12, "รูป\ฟักทองหั่นชิ้น.png", 2),
(23, 'วุ้นเส้น', 'วุ้นเส้นแห้ง', 15, "รูป\วุ้นเส้น.webp", 4),
(24, 'เส้นอุด้ง', 'เส้นอุด้งสด', 20, "รูป\อุด้ง.png", 4),
(25, 'เส้นราเมง', 'เส้นราเมงสด', 20, "รูป\เส้นราเมง.jpg", 4),
(26, 'เกี๊ยวสด', 'เกี๊ยวสดหมู/กุ้ง', 18, "รูป\เกี๊ยวสด.jpg", 4),
(27, 'ข้าวหอมมะลิ', 'ข้าวหอมมะลิร้อนๆ', 15, "รูป\ข้าวหอมมะลิ.png", 4),
(28, 'ข้าวญี่ปุ่น', 'ข้าวญี่ปุ่นร้อนๆ', 20, "รูป\ข้าวญี่ปุ่น.jpg", 4),
(29, 'ลูกชิ้นกุ้ง', 'ลูกชิ้นกุ้ง', 20, "รูป\ลูกชิ้นกุ้ง.jpg", 5),
(30, 'หมูเด้ง', 'หมูเด้งปั้นสด', 20, "รูป\หมูเด้ง.webp", 5),
(31, 'เต้าหู้ปลา', 'เต้าหู้ปลาสด', 15, "รูป\เต้าหู้ปลา.jpg", 5),
(32, 'ลูกชิ้นปลาหมึก', 'ลูกชิ้นปลาหมึกหลอด', 25, "รูป\ลูกชิ้นปลาหมึกหลอด.jpg", 5),
(33, 'ลูกชิ้นหมูทรงเครื่อง', 'ลูกชิ้นหมูปั้นสดใส่เครื่องเทศ', 25, "รูป\ลูกชิ้นหมูทรงเครื่อง.jpg", 5),
(34, 'เต้าหู้หลอด', 'เต้าหู้หลอดสดสำหรับชาบู', 15, "รูป\เต้าหู้หลอด.webp", 5),
(35, 'ลูกชิ้นปลา', 'ลูกชิ้นปลาสด', 15, "รูป\ลูกชิ้นปลา.jpg", 5),
(36, 'นักเก็ตไก่', 'นักเก็ตไก่ทอด', 25, "รูป\นักเก็ตไก่.jpg", 6),
(37, 'เกี๊ยวซ่า', 'เกี๊ยวซ่าไส้หมูทอด', 30, "รูป\เกี๊ยวซ่า.webp", 6),
(38, 'เฟรนช์ฟรายส์', 'มันฝรั่งทอดกรอบ', 20, "รูป\เฟรนฟราย.jpg", 6),
(39, 'ไก่ป๊อป', 'ไก่ชุบแป้งทอด', 25, "รูป\ไก่ป๊อป.jpg", 6),
(40, 'น้ำจิ้ม', 'น้ำจิ้มสุกี้/น้ำจิ้มซีฟู้ด', 0, "รูป\น้ำจิ้ม.jpg", 7),
(41, 'ไข่ไก่สด', 'ไข่ไก่สดสำหรับชาบู', 5, "รูป\ไข่ไก่สด.jpg", 7),
(42, 'ซุป', 'น้ำซุปใส/ต้มยำ/หมาล่า/มิโสะ', 0, "รูป\ซุปใส ต้มยำ ซุปหมาล่า ซุปมิโสะ.png", 8),
(43, 'น้ำอัดลม', 'น้ำอัดลม 1 แก้ว', 10, "รูป\โค๊ก.สไปร์ท.png", 9),
(44, 'น้ำชาเขียว', 'น้ำชาเขียวเย็น', 15, "รูป\ชาเขียว.jpg", 9),
(45, 'ชาไทย', 'น้ำชาไทยเย็น', 15, "รูป\ชาไทย.webp", 9),
(46, 'เก๊กฮวย', 'น้ำเก๊กฮวย 1 แก้ว', 15, "รูป\เก๊กฮวย.jpg", 9),
(47, 'น้ำเปล่า', 'น้ำเปล่า 1 แก้ว', 5, "รูป\น้ำเปล่า.jpg", 9),
(48, 'ไอศกรีมวนิลา', 'ไอศกรีมรสวนิลา', 15, "รูป\ติมวะนิลา.jpg", 10),
(49, 'ไอศกรีมช็อกโกแลต', 'ไอศกรีมรสช็อกโกแลต', 15, "รูป\ติมช็อค.jpg", 10),
(50, 'พุดดิ้ง', 'พุดดิ้งรสหวาน', 10, "รูป\พุดดิ้ง.jpg", 10),
(51, 'ผลไม้รวม', 'ผลไม้สดตามฤดูกาล', 20, "รูป\ผลไม้รวม.jpg", 10),
(52, 'ชีส', 'ชีสสำหรับชาบู', 10, "รูป\ชีส.jpg", 7);

-- Orders
INSERT INTO Orders (OrderID, OrderTime, TotalPrice, OrderStatus, TableID, EmployeeID) VALUES
(1, '2025-09-19 12:05:00', 70.00, 'เสิร์ฟแล้ว', 1, 2),
(2, '2025-09-19 12:10:00', 20.00, 'กำลังทำ', 2, 1),
(3, '2025-09-19 12:15:00', 0.00, 'กำลังทำ', 3, 1),
(4, '2025-09-19 12:20:00', 180.00, 'กำลังทำ', 4, 3);

-- OrderDetails
INSERT INTO OrderDetails (OrderDetailID, Quantity, PricePerUnit, ItemStatus, OrderID, MenuItemID) VALUES
(101, 2, 10.00, 'เสิร์ฟแล้ว', 1, 43),
(102, 1, 50.00, 'เสิร์ฟแล้ว', 1, 2),
(103, 2, 10.00, 'กำลังทำ', 2, 43),
(104, 1, 0.00, 'กำลังทำ', 3, 42),
(105, 3, 60.00, 'กำลังทำ', 4, 5);

-- Payments
INSERT INTO Payments (PaymentID, OrderID, EmployeeID, Amount, PaymentMethod, PaymentTime) VALUES
(1, 1, 6, 70.00, 'Qr code', '2025-09-19 12:30:00'),
(2, 2, 6, 20.00, 'เงินสด', '2025-09-19 12:35:00'),
(3, 3, 7, 20.00, 'เงินสด', '2025-09-19 12:40:00'),
(4, 4, 7, 180.00, 'Qr code', '2025-09-19 12:45:00');

-- Employees
INSERT INTO Employees (EmployeeID, FirstName, LastName, Role) VALUES
(1, 'สมชาย', 'สุขใจ', 'พนักงานบริการ'),
(2, 'ณฐัพงศ์', 'เจริญ', 'พนักงานบริการ'),
(3, 'กัญญา', 'ภูมิภัทร์', 'พนักงานบริการ'),
(4, 'อนุชา', 'บุญมี', 'พนักงานบริการ'),
(5, 'พิมพ์ชนก', 'รัตนากร', 'พนักงานครัว'),
(6, 'วรวิทย์', 'ศรีสุข', 'พนักงานแคชเชียร์'),
(7, 'สิริพร', 'แก้วใจ', 'พนักงานแคชเชียร์'),
(8, 'กฤษฎา', 'ทองชัย', 'พนักงานบริการ'),
(9, 'นภาภรณ์', 'กลิ่นใจ', 'พนักงานครัว'),
(10, 'อดิสรณ์', 'รุ่งแสง', 'พนักงานครัว'),
(11, 'ณัฐธมน', 'ศักดา', 'พนักงานครัว'),
(12, 'พงศกร', 'รุ่งเรือง', 'พนักงานบริการ');

-- Tables
INSERT INTO Tables (TableID, Capacity, Status) VALUES
(1, 4, 'ว่าง'),
(2, 4, 'ว่าง'),
(3, 4, 'ว่าง'),
(4, 4, 'ว่าง'),
(5, 4, 'ว่าง'),
(6, 4, 'ว่าง'),
(7, 4, 'ว่าง'),
(8, 4, 'ว่าง'),
(9, 4, 'ว่าง'),
(10, 6, 'ว่าง'),
(11, 6, 'ว่าง'),
(12, 6, 'ว่าง'),
(13, 8, 'ว่าง'),
(14, 8, 'ว่าง'),
(15, 8, 'ว่าง'),
(16, 8, 'ว่าง');

-- CustomizationOptions
INSERT INTO CustomizationOptions (CustomizationID, Name, Description, ExtraPrice) VALUES
(1, 'น้ำซุปใส', 'น้ำซุปใสรสกลมกล่อม', 0),
(2, 'ซุปต้มยำ', 'น้ำซุปเผ็ดรสจัดแบบไทย', 15),
(3, 'ซุปหมาล่า', 'รสเข้มข้นเผ็ดจัดจ้าน', 20),
(4, 'ซุปมิโสะ', 'น้ำซุปมิโสะเข้มข้น', 20),
(5, 'น้ำจิ้มสุกี้', 'น้ำจิ้มรสเด็ดสำหรับสุกี้', 0),
(6, 'น้ำจิ้มซีฟู้ด', 'น้ำจิ้มรสจัดสำหรับซีฟู้ด', 0),
(7, 'พริกขี้หนูซอย', 'เพิ่มพริกขี้หนูสำหรับปรุงรส', 0),
(8, 'มะนาว', 'เพิ่มมะนาวสำหรับปรุงรส', 0),
(9, 'กระเทียม', 'เพิ่มกระเทียมสำหรับปรุงรส', 0),
(10, 'โค้ก', 'น้ำโค้กซ่าๆ', 0),
(11, 'สไปรท์', 'น้ำสไปรท์', 0);

-- MenuItemCustomization
INSERT INTO MenuItemCustomization (MenuItemID, CustomizationID, IsRequired) VALUES
(42, 1, TRUE),
(42, 2, TRUE),
(42, 3, TRUE),
(42, 4, TRUE),
(40, 5, TRUE),
(40, 6, TRUE),
(40, 7, FALSE),
(40, 8, FALSE),
(40, 9, FALSE),
(43, 10, TRUE),
(43, 11, TRUE);

-- OrderDetailCustomizations
INSERT INTO OrderDetailCustomizations (OrderDetailCustomizationID, OrderDetailID, CustomizationID, Value) VALUES
(1001, 101, 10, 'น้ำโค้กซ่าๆ'),
(1002, 103, 11, 'น้ำสไปรท์'),
(1003, 104, 3, 'รสเข้มข้นเผ็ดจัดจ้าน');


