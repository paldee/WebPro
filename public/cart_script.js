// ลดจำนวน
document.querySelectorAll('.decrease-qty').forEach((btn) => {
  btn.addEventListener('click', async (e) => {
    const editqty = e.target.closest('.editqty');
    const qty = editqty.querySelector('.new-qty');
    const spanttlprice = editqty.closest('tr').querySelector('.totalPrice');
    const price = parseFloat(editqty.querySelector('.price').value);
    let qty_edit = parseInt(qty.value);
    const cartID = parseInt(editqty.querySelector('.cartID').value);

    if (qty_edit > 1) {
      qty_edit--;
      const ttlprice = price * qty_edit;
      qty.value = qty_edit;
      spanttlprice.textContent = ttlprice.toFixed(2);
    }

    try {
      await fetch('/editQty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartID, qty_edit })
      });
    } catch (err) {
      console.error("Error:", err);
    }
  });
});


// เพิ่มจำนวน
document.querySelectorAll('.increase-qty').forEach((btn) => {
  btn.addEventListener('click', async (e) => {
    const editqty = e.target.closest('.editqty');
    const qty = editqty.querySelector('.new-qty');
    const spanttlprice = editqty.closest('tr').querySelector('.totalPrice');
    const price = parseFloat(editqty.querySelector('.price').value);
    let qty_edit = parseInt(qty.value);
    const cartID = parseInt(editqty.querySelector('.cartID').value);

    qty_edit++;
    qty.value = qty_edit;
    const ttlprice = price * qty_edit;
    spanttlprice.textContent = ttlprice.toFixed(2);

    try {
      await fetch('/editQty', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ cartID, qty_edit })
      });
    } catch (err) {
      console.error("Error:", err);
    }
  });
});


//ลบรายการอาหารที่เลือกในตะกร้า
document.querySelectorAll('.deleteBtn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
        const deleteMenu = e.target.closest('.deleteMenu');
        const deleteCartID = deleteMenu.querySelector('.deleteCartID').value;
        const trMenu = document.getElementById(`${deleteCartID}`);
        trMenu.remove();

        let cartID = parseInt(deleteCartID);
        try{
            const res = await fetch('/delete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cartID
                })
            });

            const result = await res.json();
            console.log("Server:", result);
        }catch{
            console.error(err);
        }
    })
});


// เปิด modal
document.querySelectorAll('.editOptionBtn').forEach(btn => {
  btn.addEventListener('click', e => {
    const editMenu = e.target.closest('.editMenu');
    const modal = editMenu.querySelector('.editModal');
    modal.classList.add('open');
  });
});

// ปิด modal
document.querySelectorAll('.closeModalBtn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.preventDefault();
    const modal = e.target.closest('.editModal');
    modal.classList.remove('open');
  });
});

// บันทึกการแก้ไขเมนู
document.querySelectorAll('.saveEditBtn').forEach(btn => {
  btn.addEventListener('click', async e => {
    const editMenu = e.target.closest('.editMenu');
    const editCartID = parseInt(editMenu.querySelector('.editCartID').value);

    const radios = editMenu.querySelectorAll('input[type=radio]');
    const checkboxes = editMenu.querySelectorAll('input[type=checkbox]:checked');
    const selectedRadio = Array.from(radios).find(r => r.checked);
    const selectedValue = selectedRadio ? parseInt(selectedRadio.value) : null;
    const checkedValue = Array.from(checkboxes).map(cb => parseInt(cb.value));

    try {
      const res = await fetch('/customizeOption');
      const customization = await res.json();
      let option = null, addOn = null;

      customization.forEach(cus => {
        if (selectedValue === cus.CustomizationID)
          option = { description: cus.Description, extraPrice: cus.ExtraPrice };
        if (checkedValue.includes(cus.CustomizationID)) {
          if (!addOn) addOn = { description: [], extraPrice: [] };
          addOn.description.push(cus.Description);
          addOn.extraPrice.push(cus.ExtraPrice);
        }
      });

      const updateRes = await fetch('/editOption', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ editCartID, optionEdit: option, addOnEdit: addOn })
      });

      const result = await updateRes.json();
      if (result.success) location.reload();
    } catch (err) {
      console.error('Error:', err);
    }
  });
});

//confirm modal (modal ที่ยืนยันว่าจะสั่งอาหารไหม)
document.getElementById('order-menu').addEventListener('click', async () => {
  try {
    const res = await fetch('/checkCart');
    const itemInCart = await res.json();
    if (!itemInCart || itemInCart.length === 0) {
      alert('ไม่มีรายการอาหารในตะกร้า');
      return;
    }
    const confirmModal = document.querySelector('.confirm-modal');
    confirmModal.classList.add('open');
  } catch (err) {
    console.error(err);
  }
});

// ปิดกล่องยืนยัน (Cancel)
const confirmModal = document.querySelector('.confirm-modal');

document.addEventListener('click', (e) => {
  const cancel = e.target.closest('.cancleBtn'); // ใช้ class เดิม "cancleBtn"
  if (!cancel) return;
  e.preventDefault();       // กันการกระโดดไป "#"
  e.stopPropagation();      // กัน event วิ่งซ้อน
  if (confirmModal) confirmModal.classList.remove('open');
});

//กดดูรายการอาหารในหน้าตะกร้าไม่ได้ ถ้ายังไม่เคยกดสั่งอาหาร (ที่กดลง database)
document.getElementById('view-menu').addEventListener('click', async () => {
    try{
        const res = await fetch('/checkOrder');
        const orderCount = await res.json();
        const tableId = document.body.dataset.tableId;
        if(!orderCount){
            alert(`กรุณาสั่งอาหารอย่างน้อย 1 ครั้งเพื่อดูรายการอาหาร`);
            console.log(orderCount);
            return;
        }
        console.log(orderCount);
        window.location.href = `/getmoney/${tableId}/customer`;
    }catch (err) {
        console.error(err);
    }
});

document.addEventListener("change", (e) => {
  const input = e.target;

  // radio
  if (input.type === "radio") {
    const groupName = input.name;
    document.querySelectorAll(`input[name="${groupName}"]`).forEach(r => {
      const label = r.closest(".option-radio");
      if (label) label.classList.remove("active");
    });
    const label = input.closest(".option-radio");
    if (label) label.classList.add("active");
  }

  // checkbox
  if (input.type === "checkbox") {
    const label = input.closest(".option-check");
    if (label) label.classList.toggle("active", input.checked);
  }
});