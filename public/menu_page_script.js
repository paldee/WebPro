//ฝั่งเพิ่มเมนูเข้าในนตะกร้า
const butOpen_add = document.querySelectorAll(".openModal-add");
const butClose_add = document.querySelectorAll(".closeModal-add");
const modals_add = document.querySelectorAll(".modal-add");
// const addToCartBtn = document.querySelectorAll('.addToCart');

// เปิด modal
butOpen_add.forEach((btn, index) => {
    btn.addEventListener('click', () => {
        modals_add[index].classList.add('active');
    });
});

// ปิด modal
butClose_add.forEach((btn, index) => {
    btn.addEventListener('click', () => {
        modals_add[index].classList.remove('active');
        e.target.closest('.modal-add').classList.remove('active');
    });
});


const incrementQuantityBTN = document.querySelectorAll(".increment-btn");
const decrementQuantityBTN = document.querySelectorAll(".decrement-btn");
// const quantitySpan = document.querySelectorAll(".quantity");

//เพิ่มจำนวนระหว่างเลือกสินค้า
incrementQuantityBTN.forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const quantityInp = document.querySelectorAll(".quantity")[index];
        let quantity = parseInt(quantityInp.value);
        quantity++;
        quantityInp.value = quantity;
    });
});
//ลดจำนวนระหว่างเลือกสินค้า
decrementQuantityBTN.forEach((btn, index) => {
    btn.addEventListener('click', () => {
        const quantityInp = document.querySelectorAll(".quantity")[index];
        let quantity = parseInt(quantityInp.value);
        if (quantity > 1) {
            quantity--;
            quantityInp.value = quantity;
        }
    });
});

//เพิ่มเข้าตะกร้า
document.querySelectorAll('.addToCart').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
        const modal = e.target.closest('.modal-add-inner');
        const menu_id = parseInt(modal.querySelector('.menu_id').value);
        const qty = parseInt(modal.querySelector('.quantity').value);
        const name = modal.querySelector('#menuName').value;
        // เก็บค่า checkbox
        const checked = modal.querySelectorAll('input[type=checkbox]:checked');
        const checkboxValues = Array.from(checked).map(cb => parseInt(cb.value));

        // เก็บค่า radio
        const radios = modal.querySelectorAll('input[type=radio]');
        let selectedValue = null;
        if (radios.length > 0) {
            const selectedRadio = modal.querySelector('input[type=radio]:checked');
            if (!selectedRadio) {
                alert(`กรุณาเลือกประเภท${name} อย่างน้อย 1 รายการ`);
                return;
            }
            selectedValue = parseInt(selectedRadio.value);
        }

        let option = null;
        let addOn = null;
        let addOnDescription = [];
        let addOnExtra = [];
        try {
            // ดึงข้อมูล custom จาก DB
            console.log(checkboxValues);
            const res1 = await fetch('/customizeOption');
            const customization = await res1.json();

            // วนเช็คค่า
            customization.forEach((cus) => {
                // ถ้า radio ตรง
                if (selectedValue && selectedValue == cus.CustomizationID) {
                    option = { description: cus.Description, extraPrice: cus.ExtraPrice };
                }

                // ถ้า checkbox ตรง
                if (checkboxValues.includes(cus.CustomizationID)) {
                    addOnDescription.push(cus.Description);
                    addOnExtra.push(cus.ExtraPrice);
                    addOn = { description : addOnDescription, extraPrice : addOnExtra};
                    
                }
            });

            console.log("Option:", option);
            console.log("Addon:", addOn);

            // ส่งไป server
            const res2 = await fetch('/addToCart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    menu_id,
                    quantity: qty,
                    optionMenu :option,
                    addOn
                })
            });

            const result = await res2.json();
            console.log("Server:", result);
            if (result.success) {
                location.reload(); // รีเฟรช cart เพื่อให้เห็นค่าที่อัปเดต
            }

            // ปิด modal
            e.target.closest('.modal-add').classList.remove('open');

        } catch (err) {
            console.error("Error:", err);
        }
    });
});
