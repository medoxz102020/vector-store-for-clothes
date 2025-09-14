
$(function() {
    // التحقق من نموذج تسجيل الدخول
    $('#loginForm').on('submit', function(e) {
        e.preventDefault(); // منع إعادة تحميل الصفحة
        const email = $('#loginEmail').val(); // جلب البريد
        const pass = $('#loginPassword').val(); // جلب كلمة المرور
        if(email.length < 5 || pass.length < 6) {
            alert('يرجى إدخال بيانات صحيحة');
            return;
        }
        alert('تم تسجيل الدخول بنجاح!');
        $('#loginModal').modal('hide'); // إغلاق النافذة
    });
    // التحقق من نموذج إنشاء الحساب
    $('#registerForm').on('submit', function(e) {
        e.preventDefault();
        const name = $('#registerName').val();
        const email = $('#registerEmail').val();
        const pass = $('#registerPassword').val();
        if(name.length < 3 || email.length < 5 || pass.length < 6) {
            alert('يرجى إدخال جميع البيانات بشكل صحيح');
            return;
        }
        alert('تم إنشاء الحساب بنجاح!');
        $('#registerModal').modal('hide');
    });
});

// ========== نظام السلة الحديث ==========

document.addEventListener('DOMContentLoaded', function() {
  // عناصر السلة من الصفحة
  const cartCount = document.getElementById('cart-count'); // عداد السلة
  const cartItems = document.getElementById('cart-items'); // جدول المنتجات
  const cartTotal = document.getElementById('cart-total'); // مجموع الأسعار
  const emptyMsg = document.getElementById('empty-cart-msg'); // رسالة السلة الفارغة
  const cartArea = document.getElementById('cart-items-area'); // منطقة السلة

  // تحقق من وجود العناصر الأساسية
  if (!cartCount || !cartItems || !cartTotal || !emptyMsg || !cartArea) {
    console.error('⚠️ عناصر السلة غير مكتملة في الصفحة. تأكد من وجود جميع العناصر: cart-count, cart-items, cart-total, empty-cart-msg, cart-items-area');
    return;
  }

  // جلب السلة من localStorage أو مصفوفة جديدة
  function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
  }
  // حفظ السلة في localStorage
  function setCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  // تحديث عداد السلة
  function updateCartCount() {
    const cart = getCart();
    cartCount.textContent = cart.length;
  }

  // تحديث عرض السلة في النافذة
  function updateCartView() {
    const cart = getCart();
    cartItems.innerHTML = '';
    let total = 0;
    if(cart.length === 0) {
      emptyMsg.style.display = '';
      cartArea.style.display = 'none';
    } else {
      emptyMsg.style.display = 'none';
      cartArea.style.display = '';
      cart.forEach((item, idx) => {
        const tr = document.createElement('tr');
        // بناء صف المنتج في السلة
        tr.innerHTML = `
          <td><img src="${item.image}" alt="${item.name}" style="width:60px; border-radius:8px;"></td>
          <td>${item.name}</td>
          <td>${item.price} ريال</td>
          <td>${item.size ? item.size : '-'} </td>
          <td><button class="btn btn-danger btn-sm remove-item" data-idx="${idx}"><i class="fa fa-trash"></i></button></td>
        `;
        cartItems.appendChild(tr);
        total += parseFloat(item.price);
      });
    }
    cartTotal.textContent = total;
  }

  // إضافة منتج للسلة
  function addToCart(product) {
    const cart = getCart();
    cart.push(product);
    setCart(cart);
    updateCartCount();
  }

  // حذف منتج من السلة عند الضغط على زر الحذف
  cartItems.addEventListener('click', function(e) {
    if(e.target.closest('.remove-item')) {
      const idx = e.target.closest('.remove-item').dataset.idx;
      const cart = getCart();
      cart.splice(idx, 1);
      setCart(cart);
      updateCartView();
      updateCartCount();
      // إذا أصبحت السلة فارغة، أغلق النافذة تلقائياً
      if (getCart().length === 0) {
        const cartModal = document.getElementById('cartModal');
        if (cartModal) {
          const modalInstance = bootstrap.Modal.getInstance(cartModal);
          if (modalInstance) modalInstance.hide();
        }
      }
    }
  });

  // عند فتح نافذة السلة يتم تحديث العرض
  const cartModal = document.getElementById('cartModal');
  if(cartModal) {
    cartModal.addEventListener('show.bs.modal', function() {
      updateCartView();
    });
    // تفعيل إغلاق النافذة عند الضغط على الخلفية
    cartModal.addEventListener('click', function(e) {
      if (e.target === cartModal) {
        const modalInstance = bootstrap.Modal.getInstance(cartModal);
        if (modalInstance) modalInstance.hide();
      }
    });
  }

  // عند الضغط على زر "أضف للسلة" في البطاقة الخارجية
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', function(e) {
      const productDiv = e.target.closest('.product');
      const name = productDiv.querySelector('h3').innerText;
      const priceText = productDiv.querySelector('p').innerText;
      const price = priceText.match(/\d+/) ? priceText.match(/\d+/)[0] : '0';
      // دعم اختيار الصورة الظاهرة في السلايدر
      let image = '';
      const slider = productDiv.querySelector('.product-slider');
      if (slider && slider.swiper) {
        // Swiper v7+ (غير مستخدم حالياً)
        const activeSlide = slider.querySelector('.swiper-slide.swiper-slide-active img');
        if (activeSlide) image = activeSlide.getAttribute('src');
      } else if (productDiv.querySelector('.swiper-slide.swiper-slide-active img')) {
        image = productDiv.querySelector('.swiper-slide.swiper-slide-active img').getAttribute('src');
      } else if (productDiv.querySelector('img')) {
        image = productDiv.querySelector('img').getAttribute('src');
      }
      // دعم اختيار المقاس من البطاقة الخارجية
      const sizeSelect = productDiv.querySelector('.product-size');
      const size = sizeSelect ? sizeSelect.value : '';
      if (sizeSelect && !size) {
        alert('يرجى اختيار المقاس المطلوب قبل إضافة المنتج للسلة');
        sizeSelect.focus();
        return;
      }
      addToCart({name, price, image, size});
      updateCartCount();
    });
  });

  // تحديث العداد عند تحميل الصفحة
  updateCartCount();
});

//  تفعيل سلايدر Swiper لكل منتج في الصفحة
$(function() {
  document.querySelectorAll('.product-swiper').forEach(function(el) {
    new Swiper(el, {
      loop: true,
      navigation: {
        nextEl: el.querySelector('.swiper-button-next'),
        prevEl: el.querySelector('.swiper-button-prev')
      },
      pagination: {
        el: el.querySelector('.swiper-pagination'),
        clickable: true
      },
      autoplay: {
        delay: 4000, // جعل الوقت بين كل صورة أبطأ
        disableOnInteraction: false
      },
      speed: 900, // جعل مدة الانتقال أبطأ
      grabCursor: true,
      slidesPerView: 1,
      spaceBetween: 0
    });
  });
});

// ========== نافذة تفاصيل المنتج ==========
document.querySelectorAll('.product-details').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const productDiv = e.target.closest('.product');
    const priceText = productDiv.querySelector('p').innerText;
    const image = productDiv.querySelector('img') ? productDiv.querySelector('img').getAttribute('src') : '';
    const desc = productDiv.getAttribute('data-desc') || '';
    const name = productDiv.querySelector('h3').innerText;

    const html = `
      <div class='text-center mb-3'>
        <img src='${image}' alt='${name}' style='max-width:220px;max-height:220px;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,0.10);'>
      </div>
      <h4 class='mb-2'>${name}</h4>
      <div class='mb-2'>${priceText}</div>
      <div class='mb-2'>${desc}</div>
    `;
    document.getElementById('productDetailsBody').innerHTML = html;
    const modal = new bootstrap.Modal(document.getElementById('productDetailsModal'));
    modal.show();
  });
});





