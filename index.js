const { createDiffieHellmanGroup } = require('crypto');
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const port = 3000;
const session = require('express-session');
const app = express();

let db = new sqlite3.Database('restaurant.db', (err) => {
    if (err) {
        return console.error('Error : ', err.message);
    }
    console.log('Connected To Database');
});
app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(express.static('public'));
app.set('view engine', 'ejs');

app.use(session({
    secret: 'your-secret-key-for-your-store',
    resave: false,
    saveUninitialized: true,
    cookie: { maxAge: 10 * 60000 }
}));

//เริ่มต้นที่หน้า Welcome
app.get("/welcome/:tableId", (req, res) => {
    const tableId = req.params.tableId; 
    res.render("welcome", { tableId: tableId });
})

app.get('/', (req, res) => {
    res.redirect('/welcome/1');
});

app.get('/category/:id/:TableId', (req, res) => {
    //แสดงหมวดหมู่ตามตาราง categories
    let cat_id = req.params.id;
    const tableData = req.params.TableId;
    req.session.tableId = tableData
    const updateStatusSql = `UPDATE Tables SET Status = 'ไม่ว่าง' WHERE TableID = ?`;
    db.run(updateStatusSql, [tableData], (err) => {
        if (err) {
            return console.error('Error updating table status:', err.message);
        }
        console.log(`Table ${tableData} status updated to 'ไม่ว่าง'`);
    });
    const cat_sqlc = `SELECT * FROM Categories;`;
    const menu_sqlc = `SELECT * FROM MenuItems WHERE CategoryID = ?;`;
    const custom_sqlc = `SELECT * FROM menuitems
                        JOIN menuitemcustomization
                        USING (MenuItemID)
                        JOIN customizationoptions
                        USING (CustomizationID)
                        ORDER BY CustomizationID;`;
    if(!req.session.finalCart) req.session.finalCart = [];
    let finalCartLength = req.session.finalCart.length;
    db.all(cat_sqlc, (err, categories) => {
        if (err) {
            return console.error(err.message);
        }
        db.all(menu_sqlc, [cat_id], (err, menu) => {
            if (err) return console.log(err.message);
            // res.render('menu_page',
            //     {cat_data : categories,
            //     menu_data : menu}
            // );
            db.all(custom_sqlc, (err, custom) => {
                if (err) return console.error(err.message);
                // console.log(categories);
                // console.log(menu);
                // console.log(custom);
                res.render('menu_page', {
                    table: tableData,
                    cat_data: categories,
                    menu_data: menu,
                    custom_data: custom,
                    lengthCart : finalCartLength
                }
                )
            });
        });
    });
});

// function to get table info from DB
function getTable(tableId) {
    return new Promise((resolve, reject) => {
        const sql = `SELECT TableID FROM Tables WHERE TableID = ?`;
        db.get(sql, [tableId], (err, row) => {
            if (err) {
                reject(err);
            }
            // ถ้าไม่พบโต๊ะ จะคืนค่าเป็น null
            resolve(row ? row : null); 
        });
    });
}

// หน้าสั่งอาหารหลังกดเริ่มสั่งอาหาร
app.get('/category/:id', (req, res) => {
    //แสดงหมวดหมู่ตามตาราง categories
    let cat_id = req.params.id;
    const tableData = req.session.tableId
    const cat_sqlc = `SELECT * FROM Categories;`;
    const menu_sqlc = `SELECT * FROM MenuItems WHERE CategoryID = ?;`;
    const custom_sqlc = `SELECT * FROM menuitems
                        JOIN menuitemcustomization
                        USING (MenuItemID)
                        JOIN customizationoptions
                        USING (CustomizationID)
                        ORDER BY CustomizationID;`;
    if(!req.session.finalCart) req.session.finalCart = [];
    let finalCartLength = req.session.finalCart.length;
    db.all(cat_sqlc, (err, categories) => {
        if (err) {
            return console.error(err.message);
        }
        db.all(menu_sqlc, [cat_id], (err, menu) => {
            if (err) return console.log(err.message);
            // res.render('menu_page',
            //     {cat_data : categories,
            //     menu_data : menu}
            // );
            db.all(custom_sqlc, (err, custom) => {
                if (err) return console.error(err.message);
                // console.log(categories);
                // console.log(menu);
                // console.log(custom);
                res.render('menu_page', {
                    table: tableData,
                    cat_data: categories,
                    menu_data: menu,
                    custom_data: custom,
                    lengthCart : finalCartLength
                }
                )
            });
        });
    });
});


app.get('/customizeOption', (req, res) => {
    const sqlc = `SELECT * FROM CustomizationOptions;`;
    db.all(sqlc, (err, rows) => {
        if (err) return res.status(500).json({ error: "Database error" });
        res.json(rows);
    })
});


app.post('/addToCart', (req, res) => {
    const { menu_id, quantity, optionMenu, addOn } = req.body;

    if (!req.session.cart_id) req.session.cart_id = [];
    if (!req.session.qty) req.session.qty = [];
    if (!req.session.option) req.session.option = [];
    if (!req.session.addon) req.session.addon = [];

    req.session.cart_id.push(menu_id);
    req.session.qty.push(quantity);
    req.session.option.push(optionMenu);
    req.session.addon.push(addOn);

    console.log("Cart:", req.session.cart_id);
    console.log("Qty:", req.session.qty);
    console.log("Option :", req.session.option);
    console.log("Addon :", req.session.addon);


    let cart_id = req.session.cart_id || [];
    let option = req.session.option || [];
    let addon = req.session.addon || [];

    if (!req.session.cartSimple) req.session.cartSimple = [];
    if (!req.session.cartCustom) req.session.cartCustom = [];

    const sqlc = `SELECT * FROM MenuItems WHERE MenuItemID in (${cart_id.join(', ')})`;
    db.all(sqlc, (err, rows) => {
        if (err) return console.log(err.message);
        cart_id.forEach((c_id, index) => {
            let menu = rows.find(r => r.MenuItemID == c_id);
            let qty = parseInt(req.session.qty[index]);

            if (option[index] == null && addon[index] == null) {
                // ไม่มี option/addon
                let index_cart = req.session.cartSimple.findIndex(i => i.MenuItemID == c_id);
                if (index_cart !== -1) {
                    req.session.cartSimple[index_cart].quantity += qty;
                    req.session.cartSimple[index_cart].totalPrice =
                        req.session.cartSimple[index_cart].quantity * req.session.cartSimple[index_cart].Price;
                } else {
                    menu.quantity = qty;
                    menu.totalPrice = qty * menu.Price;
                    menu.option = null;
                    menu.addon = null;
                    req.session.cartSimple.push(menu);
                }
            } else {
                //มี option
                let index_cart = req.session.cartCustom.findIndex(i =>
                    i.MenuItemID == c_id &&
                    JSON.stringify(i.option) === JSON.stringify(option[index]) &&
                    JSON.stringify(i.addon) === JSON.stringify(addon[index])
                );

                if (index_cart !== -1) {
                    req.session.cartCustom[index_cart].quantity += qty;

                    let extraOption = req.session.cartCustom[index_cart].option?.extraPrice || 0;
                    let extraAddon = 0;
                    if (req.session.cartCustom[index_cart].addon) {
                        req.session.cartCustom[index_cart].addon.extraPrice.forEach(ex => extraAddon += ex);
                    }
                    req.session.cartCustom[index_cart].totalPrice =
                        req.session.cartCustom[index_cart].quantity *
                        (req.session.cartCustom[index_cart].Price + extraOption + extraAddon);

                } else {
                    menu.quantity = qty;
                    menu.option = option[index];
                    menu.addon = addon[index];

                    let extraOption = menu.option.extraPrice;
                    let extraAddon = 0;
                    if (menu.addon) {
                        menu.addon.extraPrice.forEach((ex) => extraAddon += ex);
                    }
                    menu.Price += extraOption + extraAddon;
                    menu.totalPrice = menu.quantity * menu.Price;
                    req.session.cartCustom.push(menu);
                }
            }
        });
        req.session.cart_id = [];
        req.session.qty = [];
        req.session.option = [];
        req.session.addon = [];

        // รวมสอง cart ก่อน render
        const finalCart = [...req.session.cartSimple, ...req.session.cartCustom];
        //กำหนด CartID เพิ่มเพื่อใช้ในดารเข้าถึงในการปรับแต่งก่อนเข้า database
        for (let i = 0; i < finalCart.length; i++) {
            finalCart[i].CartID = i + 1;
        }
        // กำหนด finalCart เป็น session
        req.session.finalCart = finalCart;
        console.log("Cart Info:", req.session.finalCart);

        res.json({
            success: true,
            finalCart: req.session.finalCart
        });
    });
});

app.get('/cart', (req, res) => {
    const sqlc = `SELECT * FROM menuitems
                        JOIN menuitemcustomization
                        USING (MenuItemID)
                        JOIN customizationoptions
                        USING (CustomizationID)
                        ORDER BY CustomizationID;`;
    db.all(sqlc, (err, rows) => {
        if (err) return console.error(err.message);
        // console.log(rows);
        if (req.session.finalCart) {
            res.render('cart', {
                cart: req.session.finalCart,
                customEdit: rows,
                tableId: req.session.tableId
            });
        } else {
            res.render('cart', { cart: [], customEdit: [] });
        }
    });
});

// ปรับแต่งตัวเลือก
app.post('/editOption', (req, res) => {
    const { editCartID, optionEdit, addOnEdit } = req.body;

    console.log('CartID Edit : ', editCartID);
    console.log('Option. Edit : ', optionEdit);
    console.log('AddOn Edit : ', addOnEdit);
    console.log('Final Cart : ', req.session.finalCart);
    
    req.session.finalCart.forEach((item) => {
        if (item.CartID == editCartID) {
            // ลบราคาเก่าก่อน
            let oldOption = item.option?.extraPrice || 0; // ถ้า option เป็น null จะได้ 0
            let oldAddon = 0;
            if (item.addon?.extraPrice) {
                oldAddon = item.addon.extraPrice.reduce((sum, val) => sum + val, 0);
            }

            item.Price = item.Price - oldOption - oldAddon;

            // อัพเดตเป็น option/addon ใหม่
            item.option = optionEdit;
            item.addon = addOnEdit;

            let newOption = item.option?.extraPrice || 0;
            let newAddon = 0;
            if (item.addon?.extraPrice) {
                newAddon = item.addon.extraPrice.reduce((sum, val) => sum + val, 0);
            }

            item.Price = item.Price + newOption + newAddon;
            item.totalPrice = item.quantity * item.Price;
        }
    });

    console.log('Edit Final : ', req.session.finalCart);
    res.json({ success: true });
});

//ปรับค่า quantity ในตะกร้า
app.post('/editQty', (req, res) => {
    const { cartID, qty_edit } = req.body;
    console.log('CartID :', cartID);
    console.log('Qty_edit :', qty_edit);
    // console.log('FinalCart :', req.session.finalCart);
    req.session.finalCart.forEach((item) => {
        if (item.CartID == cartID) {
            item.quantity = qty_edit;
            let extraAddon = 0;
            if (item.addon != null) {
                item.addon.extraPrice.forEach((ex) => extraAddon += ex);
            }
            let extraOption = 0;
            if (item.option != null) extraOption = item.option.extraPrice;
            // item.totalPrice = qty_edit * (item.Price + extraOption + extraAddon);
            item.totalPrice = qty_edit * item.Price;
        }

    });
    console.log('FinalCart :', req.session.finalCart);

    // res.render('cart', { cart : req.session.finalCart});
    res.json({ success: true });
});

//ลบรายการอาหารในตะกร้า
app.post('/delete', (req, res) => {
    const cartID = req.body.cartID;
    let indexToRemoveFinal = req.session.finalCart.findIndex(i => i.CartID == cartID);
    req.session.finalCart.splice(indexToRemoveFinal, 1);

    let indexToRemoveSimple = req.session.cartSimple.findIndex(i => i.CartID == cartID);
    if (indexToRemoveSimple !== -1) req.session.cartSimple.splice(indexToRemoveSimple, 1);
    // req.session.cartSimple.splice(indexToRemoveSimple, 1);

    let indexToRemoveCustom = req.session.cartCustom.findIndex(i => i.CartID == cartID);
    if (indexToRemoveCustom !== -1) req.session.cartCustom.splice(indexToRemoveCustom, 1);
    // req.session.cartSimple = [];
    // req.session.cartCustom = [];
    console.log('Removed : ', req.session.finalCart);

    res.json({ success: true })
});


app.get('/confirm', (req, res) => {
    const tableID = req.query.TableID;
    const finalCart = req.session.finalCart;
    let orderTotal = 0;
    if(!req.session.orderCount) req.session.orderCount = 0;
    finalCart.forEach(item => orderTotal += item.totalPrice);

    const sqlc_custom = `SELECT * FROM CustomizationOptions;`;

    db.all(sqlc_custom, (err, custom) => {
        if (err) return console.error(err.message);

        db.serialize(() => {
            db.run("BEGIN TRANSACTION");

            db.run(`INSERT INTO Orders(OrderTime, TotalPrice, OrderStatus, TableID, EmployeeID)
                    VALUES (datetime('now', '+7 hours'), ?, 'ใหม่', ?, 1)`, [orderTotal, tableID], function (err) {
                if (err) return console.error(err.message);
                const orderID = this.lastID;

                finalCart.forEach(item => {
                    db.run(`INSERT INTO OrderDetails(Quantity, PricePerUnit, ItemStatus, OrderID, MenuItemID)
                            VALUES (?, ?, 'ใหม่', ?, ?)`,
                        [item.quantity, item.Price, orderID, item.MenuItemID], function (err) {
                            if (err) return console.error(err.message);
                            const orderDetailID = this.lastID;

                            if (item.option) {
                                const opt = custom.find(c => c.Description === item.option.description);
                                if (opt) {
                                    db.run(`INSERT INTO OrderDetailCustomizations(OrderDetailID, CustomizationID, Value)
                                        VALUES (?, ?, ?)`, [orderDetailID, opt.CustomizationID, item.option.description]);
                                }
                            }

                            if (item.addon) {
                                item.addon.description.forEach(aon => {
                                    const aOpt = custom.find(c => c.Description === aon);
                                    if (aOpt) {
                                        db.run(`INSERT INTO OrderDetailCustomizations(OrderDetailID, CustomizationID, Value)
                                            VALUES (?, ?, ?)`, [orderDetailID, aOpt.CustomizationID, aon]);
                                    }
                                });
                            }
                        });
                });
            });

            db.run("COMMIT", (err) => {
                if (err) return console.error(err.message);
                req.session.finalCart = [];
                req.session.cartCustom = [];
                req.session.cartSimple = [];
                req.session.orderCount += 1;
                res.redirect('/doing');
            });
        });
    });
});

//หน้ากำลังทำ
app.get('/doing', (req, res) => {
    res.render('doing', { tableId: req.session.tableId });
});

//ส่งข้อมูลว่ามีข้อมูลในตะกร้าไหม ใช้ในการเช็คเผื่อกดสั่งแต่ไม่มีรายการในตะกร้า
app.get('/checkCart', (req, res) => {
    if (!req.session.finalCart) req.session.finalCart = [];
    res.json(req.session.finalCart);
});
//ส่งข้อมูลจำนวนครั้งที่เอาข้อมูลลง database ใช้เช็คว่าได้กดสั่งอย่างน้อย 1 ครั้งหรือยังเพื่อสามารถดูรายการก่อนชำระเงินได้
// อาจจะต้องเปลี่ยนเป็น 0 หลังจากชำระเงิน
app.get('/checkOrder', (req, res) => {
    if(!req.session.orderCount) req.session.orderCount = 0;
    console.log(req.session.orderCount);
    res.json(req.session.orderCount);
});
//หน้าชำระเงิน
app.get('/payment', (req, res) => {
    res.render('payment');
})
//หน้า qr จ่ายเงิน
app.get('/qrcode', (req,res) => {
    res.render('qrcode');
})
//หน้าขอบคุณ
// ในไฟล์ index.js

// อัปเกรด Route นี้
app.get('/thank', (req, res) => {
    const { TableID, method } = req.query
    if (TableID) {
        const tableid = TableID;
        const method = "QR";
        const query = `
            SELECT
                SUM((mi.Price + COALESCE(c.ExtraPriceSum, 0)) * od.Quantity) AS RawTotal
            FROM Orders o
            JOIN OrderDetails od ON o.OrderID = od.OrderID
            JOIN MenuItems mi ON od.MenuItemID = mi.MenuItemID
            LEFT JOIN (
                SELECT odc.OrderDetailID, SUM(co.ExtraPrice) as ExtraPriceSum
                FROM OrderDetailCustomizations odc
                JOIN CustomizationOptions co ON odc.CustomizationID = co.CustomizationID
                GROUP BY odc.OrderDetailID
            ) c ON od.OrderDetailID = c.OrderDetailID
            WHERE o.TableID = ? AND o.OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')
        `;
            db.get(query, [tableid], (err, row) => {
                if (err) {
                     return res.render('thankyou', { paymentSuccess: false, paymentMethod: null })
                    
                }
                const rawTotal = row.RawTotal || 0;
                const serviceCharge = rawTotal * 0.10;
                const vat = (rawTotal + serviceCharge) * 0.07;
                const totalAmount = rawTotal + serviceCharge + vat;
                const sql_payment = `INSERT INTO Payments values(null, ?, ?, ?, CURRENT_TIMESTAMP)`;
                const sql_update_table = `UPDATE Tables SET Status = "ชำระเงินแล้ว" WHERE TableID = ?`;
                const sql_update_orders = `UPDATE Orders SET OrderStatus = "ชำระเงินแล้ว" WHERE TableID = ? AND OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')`;

                db.serialize(() => {
                    db.run(sql_payment, [tableid, totalAmount.toFixed(2), method]);
                    db.run(sql_update_table, [tableid]);
                    db.run(sql_update_orders, [tableid], (err) => {
                        if (err) 
                            return res.render('thankyou', { paymentSuccess: false, paymentMethod: null })
                        console.log(`Table ${tableid} payment confirmed`)
                        res.render('thankyou', { paymentSuccess: true, paymentMethod: 'QR' })
                    })
                });
            });
        } else {
            res.render('thankyou', { paymentSuccess: false, paymentMethod: method })
    }
});


//-------------------------------------------------------kitchen--------------------------------------------
app.get('/kitchen', function (req, res) {
    const query = `	SELECT o.OrderID, o.TableID, o.OrderTime, o.OrderStatus,
		(SELECT json_group_array(
			json_object('OrderDetailID', ordin.OrderDetailID,
			'Quantity', ordin.Quantity,
			'Menuname', mein.Name,
			'custom', (SELECT json_group_array(odcin.Value)
			from OrderDetailCustomizations odcin
			where odcin.OrderDetailID = ordin.OrderDetailID)))as Detail
		from OrderDetails ordin inner join MenuItems mein on ordin.MenuItemID = mein.MenuItemID
		where ordin.OrderID = o.OrderID) as detai
	from Orders o
	WHERE OrderStatus = "ใหม่" or o.OrderStatus = "กำลังทำ"
	GROUP by o.OrderID
	order by o.OrderTime ASC`;
    db.all(query, (err, rows) => {
        if (err) {
            console.log(err.message);
        }
        console.log(rows);
        res.render('menuqueue', { data: rows });
    });
});

// 
app.get('/getstatusdone', function (req, res) {
    const { id } = req.query
    let sql = `update Orders
        set OrderStatus = "เสิร์ฟแล้ว"
        WHERE OrderId =  ${id}`;
    console.log(sql);
    db.run(sql, (err) => {
        if (err) {
            return console.error('Error update data:', err.message);
        }
        console.log('Data update successful');
    });
    res.redirect("/kitchen")
})

app.get('/getstatusondoing', function (req, res) {
    const { id } = req.query
    let sql = `update Orders
        set OrderStatus = "กำลังทำ"
        WHERE OrderId =  ${id}`;
    console.log(sql);
    db.run(sql, (err) => {
        if (err) {
            return console.error('Error update data:', err.message);
        }
        console.log('Data update successful');
    });
    res.redirect("/kitchen")
})
//-------------------------------------------------------service--------------------------------------------
app.get('/cashier', function (req, res) {
    const {payment} = req.query
    const query = `select TableID, Status, Capacity from Tables	`;
    db.all(query, (err, rows) => {
        if (err) {
            console.log(err.message);
        }
        console.log(rows);
        res.render('table', { data: rows, role: "cashier", paymentStatus: payment });
    });
});

app.get('/service', function (req, res) {
    const query = `select TableID, Status, Capacity from Tables	`;
    db.all(query, (err, rows) => {
        if (err) {
            console.log(err.message);
        }
        console.log(rows);
        res.render('table', { data: rows, role: "service" });
    });
});

app.get('/getchangestatuson', function (req, res) {
    const { id } = req.query
    let sql = `update Tables
        set Status = "กำลังเคลียร์"
        WHERE TableId =  ${id}`;
    console.log(sql);
    db.run(sql, (err) => {
        if (err) {
            return console.error('Error update data:', err.message);
        }
        console.log('Data update successful');
    });
    res.redirect("/service")
})

app.get('/getchangestatusfree', function (req, res) {
    const { id } = req.query
    let sql = `update Tables
        set Status = "ว่าง"
        WHERE TableId =  ${id}`;
    console.log(sql);
    db.run(sql, (err) => {
        if (err) {
            return console.error('Error update data:', err.message);
        }
        console.log('Data update successful');
    });
    res.redirect("/service")
})
//-------------------------------------------------------casheir--------------------------------------------
//ลูกค้า + เเคชเชียร์
app.get('/getmoney/:id/:role', function (req, res) {
    const id = req.params.id
    const role = req.params.role;
    const query = `SELECT 
            t.TableID,json_group_array(JSON_object(
                'order', (
                    select json_group_array(
                            json_object(
                            'menu', mi.Name,
                            'price', mi.Price,
                            'quantity', od.Quantity,
                            'custom', (
                                select json_group_array(
                                        json_object(
                                            'name', co.Name,
                                            'extra', co.ExtraPrice
                                        ))
                                FROM OrderDetailCustomizations odc
                                join CustomizationOptions co 
                                ON odc.CustomizationID = co.CustomizationID
                                where odc.OrderDetailID = od.OrderDetailID
                            )))
                    from OrderDetails od
                    join MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    where od.OrderID = o.OrderID),
                'totalprice', (
                    SELECT sum(
                            (mi.Price + COALESCE((SELECT SUM(co.ExtraPrice)
                                                    FROM OrderDetailCustomizations odc
                                                    join CustomizationOptions co 
                                                    ON odc.CustomizationID = co.CustomizationID
                                                    where odc.OrderDetailID = od.OrderDetailID),0)
                            ) * od.Quantity)
                    FROM OrderDetails od
                    JOIN MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    WHERE od.OrderID = o.OrderID
                ))
            ) AS "order"
            from Tables t
            join Orders o ON t.TableID = o.TableID
            WHERE o.OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')
            group by t.TableID
            having t.TableID = ${id}`
    db.all(query, (err, rows) => {
        if (err) {
            console.log(err.message);
        }
        console.log(rows);
        // console.log(query)
        res.render('1vieworder', { data: rows, role: role });;
    });
});

app.get('/cashierback', function (req, res) {
    res.redirect("/cashier")
})

//ลูกค้า + เเคชเชียร์
app.get('/timeforpay/:id/:role', function (req, res) {
    const id = req.params.id
    const role = req.params.role
    const query = `SELECT 
            t.TableID,json_group_array(JSON_object(
                'order', (
                    select json_group_array(
                            json_object(
                            'menu', mi.Name,
                            'price', mi.Price,
                            'quantity', od.Quantity,
                            'custom', (
                                select json_group_array(
                                        json_object(
                                            'name', co.Name,
                                            'extra', co.ExtraPrice
                                        ))
                                FROM OrderDetailCustomizations odc
                                join CustomizationOptions co 
                                ON odc.CustomizationID = co.CustomizationID
                                where odc.OrderDetailID = od.OrderDetailID
                            )))
                    from OrderDetails od
                    join MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    where od.OrderID = o.OrderID),
                'totalprice', (
                    SELECT sum(
                            (mi.Price + COALESCE((SELECT SUM(co.ExtraPrice)
                                                    FROM OrderDetailCustomizations odc
                                                    join CustomizationOptions co 
                                                    ON odc.CustomizationID = co.CustomizationID
                                                    where odc.OrderDetailID = od.OrderDetailID),0)
                            ) * od.Quantity)
                    FROM OrderDetails od
                    JOIN MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    WHERE od.OrderID = o.OrderID
                ))
            ) AS "order"
            from Tables t
            join Orders o ON t.TableID = o.TableID
            WHERE o.OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')
            group by t.TableID
            having t.TableID = ${id}`
    db.all(query, (err, rows) => {
        if (err) {
            console.log(err.message);
        }
        console.log(rows);
        // console.log(query)
        res.render('2viewordertotal', { data: rows, role: role });
    });
})

app.get('/casheirbackorder/:id/:role', function (req, res) {
    const {id,role} = req.params;
    // console.log(id)
    res.redirect(`/getmoney/${id}/${role}`)
})


// ไปqr (เวอร์ชันอัปเดตสำหรับทุกคน)
app.get('/qrcode/:id/:role', (req, res) => {
    const { id, role } = req.params;
    const query = `
        SELECT
            SUM((mi.Price + COALESCE(c.ExtraPriceSum, 0)) * od.Quantity) AS RawTotal
        FROM Orders o
        JOIN OrderDetails od ON o.OrderID = od.OrderID
        JOIN MenuItems mi ON od.MenuItemID = mi.MenuItemID
        LEFT JOIN (
            SELECT odc.OrderDetailID, SUM(co.ExtraPrice) as ExtraPriceSum
            FROM OrderDetailCustomizations odc
            JOIN CustomizationOptions co ON odc.CustomizationID = co.CustomizationID
            GROUP BY odc.OrderDetailID
        ) c ON od.OrderDetailID = c.OrderDetailID
        WHERE o.TableID = ? AND o.OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')
    `;

    db.get(query, [id], (err, row) => {
        if (err) {
            console.error("Database error in /qrcode route:", err.message);
            return res.render('qrcode', { tableId: id, role: role, totalAmount: '0.00' });
        }

        const rawTotal = row.RawTotal || 0;
        const serviceCharge = rawTotal * 0.10;
        const vat = (rawTotal + serviceCharge) * 0.07;
        const totalAmount = rawTotal + serviceCharge + vat;
        res.render('qrcode', {
            tableId: id,
            role: role,
            totalAmount: totalAmount.toFixed(2)
        });
    });
});

//ลูกค้า + เเคชเชียร์
app.get('/choosepaymentmethod', function (req, res) {
    const {id, method, role} = req.query
    // console.log(`> Table ID: ${id}`);
    // console.log(`> Method: ${method}`);
    // console.log(`> Role: ${role}`);
    if (role == 'customer') {
        if (method == 'cashier') {
           return res.redirect('/thank?method=cashier');
        }
        if (method == 'QR') {
            // ส่งไปที่ Route ใหม่สำหรับ QR Code
            return res.redirect(`/qrcode/${id}/customer`);
        }
    }if (role == 'cashier') {
        if (method == 'QR') {
            return res.redirect(`/qrcode/${id}/cashier`);
            
        }
        if (method == 'cashier') {
            const query = `SELECT 
            t.TableID,json_group_array(JSON_object(
                'order', (
                    select json_group_array(
                            json_object(
                            'menu', mi.Name,
                            'price', mi.Price,
                            'quantity', od.Quantity,
                            'custom', (
                                select json_group_array(
                                        json_object(
                                            'name', co.Name,
                                            'extra', co.ExtraPrice
                                        ))
                                FROM OrderDetailCustomizations odc
                                join CustomizationOptions co 
                                ON odc.CustomizationID = co.CustomizationID
                                where odc.OrderDetailID = od.OrderDetailID
                            )))
                    from OrderDetails od
                    join MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    where od.OrderID = o.OrderID),
                'totalprice', (
                    SELECT sum(
                            (mi.Price + COALESCE((SELECT SUM(co.ExtraPrice)
                                                    FROM OrderDetailCustomizations odc
                                                    join CustomizationOptions co 
                                                    ON odc.CustomizationID = co.CustomizationID
                                                    where odc.OrderDetailID = od.OrderDetailID),0)
                            ) * od.Quantity)
                    FROM OrderDetails od
                    JOIN MenuItems mi ON od.MenuItemID = mi.MenuItemID
                    WHERE od.OrderID = o.OrderID
                ))
            ) AS "order"
            from Tables t
            join Orders o ON t.TableID = o.TableID
            WHERE o.OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')
            group by t.TableID
            having t.TableID = ${id}`
            db.all(query, (err, rows) => {
                if (err) {
                    return console.log(err.message);
                }
                console.log(rows);
                 // console.log(query)
                res.render('3casheirmethod', { data: rows, role: role });
            });
            return;
        }
    }})

app.get('/cashorcreadit', function (req, res) {
    const { tableid, amount ,method } = req.query
    console.log(tableid, amount, method)
    let sql = `insert into Payments values(null, ${tableid}, ${amount}, "${method}", CURRENT_TIMESTAMP);`
    let sql2 = `update Tables set Status = "ชำระเงินแล้ว" where TableID = ${tableid} `
    const sql3 = `UPDATE Orders 
              SET OrderStatus = "ชำระเงินแล้ว" 
              WHERE TableID = ? AND OrderStatus IN ('ใหม่', 'กำลังทำ', 'เสิร์ฟแล้ว')`
    console.log(sql2);
    db.run(sql, (err) => {
        if (err) {
            return console.error('Error inserting data:', err.message);
        }
        console.log('Data inserted successful');
    });
    db.run(sql2, (err) => {
        if (err) {
            return console.error('Error inserting data:', err.message);
        }
        console.log('Data update successful');
    });
    
    db.run(sql3, [tableid], (err) => {
        if (err) {
            return console.error('Error updating orders:', err.message);
        }
        console.log(`Orders for TableID ${tableid} have been marked as paid.`);
    });
    res.redirect("/cashier?payment=success");
})


app.get('/cashierbackordertotal/:id/:role', function (req, res) {
    const { id, role } = req.params;
    // console.log(id)
    res.redirect(`/timeforpay/${id}/${role}`)
})

// Starting the server
app.listen(port,'0.0.0.0' ,() => {
    console.log("Server started.");
});