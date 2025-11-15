$(document).ready(function() {
    var countElement = $(".cart-count");
    var cartButtons = $(".cart");

    // إنشاء الـ popup للسلة
    var cartPopup = $('<div id="cart-popup" style="position:fixed; top:80px; right:20px; background:#fff; border:1px solid #ccc; padding:15px; width:300px; max-height:400px; overflow:auto; display:none; z-index:999;"></div>');
    $("body").append(cartPopup);

    var pageName = $("body").attr("id") || "default";

    // تحديث عداد السلة
    function updateCartCount() {
        var total = 0;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key.includes("_product_") && !key.includes("_info")) {
                total += parseInt(localStorage.getItem(key));
            }
        }
        countElement.text(total);
        localStorage.setItem("count_in_local_storage", total);
    }

    // حفظ المنتج بالكمية، الاسم، والصورة
    function saveProductQty(productId, qty, name, img) {
        if (qty > 0) {
            localStorage.setItem(productId, qty);
            localStorage.setItem(productId + "_info", JSON.stringify({name: name, img: img}));
        } else {
            localStorage.removeItem(productId);
            localStorage.removeItem(productId + "_info");
        }
        updateCartCount();
    }

    // إنشاء مربع التحكم بالكمية
    function addQtyBox($btn, qty, productId, productName, productImg) {
        var $container = $('<div class="d-flex align-items-center mb-2" style="gap:10px;"></div>');
        var $minus = $('<button class="btn btn-danger btn-sm">-</button>');
        var $qtyDisplay = $('<span>' + qty + '</span>');
        var $plus = $('<button class="btn btn-success btn-sm">+</button>');

        $container.append($minus, $qtyDisplay, $plus);
        $btn.parent().append($container);

        saveProductQty(productId, qty, productName, productImg);

        $plus.click(function() {
            qty++;
            $qtyDisplay.text(qty);
            saveProductQty(productId, qty, productName, productImg);
        });

        $minus.click(function() {
            qty--;
            if (qty <= 0) {
                $container.remove();
                $btn.show();
                saveProductQty(productId, 0, productName, productImg);
            } else {
                $qtyDisplay.text(qty);
                saveProductQty(productId, qty, productName, productImg);
            }
        });
    }

    // إعداد أزرار الـ Add to Cart
    cartButtons.each(function(index) {
        var $button = $(this);
        var $card = $button.closest(".card");
        var productId = pageName + "_product_" + index;
        var productName = $card.find(".card-text").text().trim();
        var productImg = $card.find("img").attr("src");
        var savedQty = parseInt(localStorage.getItem(productId)) || 0;

        if (savedQty > 0) {
            $button.hide();
            addQtyBox($button, savedQty, productId, productName, productImg);
        }

        $button.click(function(e) {
            e.preventDefault();
            $button.hide();
            addQtyBox($button, 1, productId, productName, productImg);
        });
    });

    // عرض السلة عند الضغط على أيقونة الكارت
    $(".navbar-nav img[alt='Cart']").click(function() {
        cartPopup.empty();
        cartPopup.append('<h5>Cart Items</h5>');
        var hasItems = false;
        for (var i = 0; i < localStorage.length; i++) {
            var key = localStorage.key(i);
            if (key.includes("_product_") && !key.includes("_info")) {
                var qty = parseInt(localStorage.getItem(key));
                var info = JSON.parse(localStorage.getItem(key + "_info"));
                if (info) {
                    var itemDiv = $('<div class="d-flex align-items-center mb-2" style="gap:10px;"></div>');
                    var img = $('<img src="'+info.img+'" width="50">');
                    var name = $('<span>'+info.name+' x'+qty+'</span>');
                    itemDiv.append(img, name);
                    cartPopup.append(itemDiv);
                    hasItems = true;
                }
            }
        }
        if (!hasItems) cartPopup.append('<p>Your cart is empty</p>');
        cartPopup.toggle();
    });

    // التحديث الأول للعداد عند تحميل الصفحة
    updateCartCount();
});
