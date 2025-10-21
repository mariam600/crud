var ProductNameInput = document.getElementById("ProductName");
var ProductPriceInput = document.getElementById("ProductPrice");
var ProductCategoryInput = document.getElementById("ProductCategory");
var ProductDescriptionInput = document.getElementById("ProductDescription");
var ProductImageInput = document.getElementById("ProductImage");
var SearchInput = document.getElementById("ProductSearchInput");

var addBtn = document.getElementById("addBtn");
var UpdateBtn = document.getElementById("UpdateBtn");
var temp;

var products = [];


if (localStorage.getItem("productsList") !== null) {
  products = JSON.parse(localStorage.getItem("productsList"));
  displayproducts(products);
}


var regex = {
  ProductName: {
    value: /^[A-Z][a-zA-Z\s]{2,15}$/,
    isValid: false,
    message: "Name should start with a capital letter and be 3–15 letters."
  },
  ProductPrice: {
    value: /^(?:[1-9]\d{0,3})(?:\.\d{1,2})?$/,
    isValid: false,
    message: "Price must be between 1 and 9999 (optional 2 decimals)."
  },
  ProductCategory: {
    value: /^(tv|mobile|screen|laptop)$/i,
    isValid: false,
    message: "Allowed categories: tv, mobile, screen, laptop."
  },
  ProductDescription: {
    value: /^.{20,300}$/,
    isValid: false,
    message: "Description must be at least 20 characters (max 300)."
  },
  ProductImage: {
    value: /\.(jpg|jpeg|png)$/i,
    isValid: true, 
    message: "Image must be JPG or PNG format."
  }
};

function ValidateProductInputs(element) {
  var rule = regex[element.id];
  if (!rule) return;

  if (element.type === "file") {
    var fileName = element.files[0]?.name || "";
    if (fileName === "" || regex.ProductImage.value.test(fileName)) {
      element.classList.add("is-valid");
      element.classList.remove("is-invalid");
      rule.isValid = true;
      showAlert(element, false);
    } else {
      element.classList.add("is-invalid");
      element.classList.remove("is-valid");
      rule.isValid = false;
      showAlert(element, true, rule.message);
    }
    toggleAddBtn();
    return;
  }

  if (rule.value.test(element.value.trim())) {
    element.classList.add("is-valid");
    element.classList.remove("is-invalid");
    rule.isValid = true;
    showAlert(element, false);
  } else {
    element.classList.add("is-invalid");
    element.classList.remove("is-valid");
    rule.isValid = false;
    showAlert(element, true, rule.message);
  }

  if (element.value.trim() === "") {
    element.classList.remove("is-valid", "is-invalid");
  }

  toggleAddBtn();
}

function showAlert(element, show, msg = "") {
  var alertBox = element.parentElement.querySelector(".alert");
  if (alertBox) {
    if (show) {
      alertBox.textContent = msg;
      alertBox.classList.replace("d-none", "d-block");
    } else {
      alertBox.classList.replace("d-block", "d-none");
    }
  }
}

function toggleAddBtn() {
  if (
    regex.ProductName.isValid &&
    regex.ProductPrice.isValid &&
    regex.ProductCategory.isValid &&
    regex.ProductDescription.isValid &&
    regex.ProductImage.isValid
  ) {
    addBtn.disabled = false;
  } else {
    addBtn.disabled = true;
  }
}

function addproduct() {
  var product = {
    id: products.length,
    name: ProductNameInput.value.trim(),
    price: ProductPriceInput.value,
    category: ProductCategoryInput.value.trim(),
    description: ProductDescriptionInput.value.trim(),
    image: ProductImageInput.files[0]?.name || "Image-not-found.png"
  };

  products.push(product);
  localStorage.setItem("productsList", JSON.stringify(products));
  displayproducts(products);
  clearForm();
}

function displayproducts(list) {
  var cartona = '';
  for (var i = 0; i < list.length; i++) {
    if (!list[i]) continue;
    cartona += `
      <tr>
        <th scope="row">${i + 1}</th>
        <td><img src="images/${list[i].image}" style="width:50px; height:50px; object-fit:cover;"></td>
        <td>${list[i].newName ? list[i].newName : list[i].name}</td>
        <td>${list[i].price}</td>
        <td>${list[i].category}</td>
        <td>${list[i].description}</td>
        <td>
          <button onclick="deleteproduct(${list[i].id})" class="btn btn-danger btn-sm">
            <i class="fa-solid fa-trash"></i>
          </button>
          <button onclick="fillUpdateInputs(${i})" class="btn btn-success btn-sm">
            <i class="fa-solid fa-pen-to-square"></i>
          </button>
        </td>
      </tr>`;
  }
  document.getElementById("myBody").innerHTML = cartona;
}


function deleteproduct(id) {
  for (var i = 0; i < products.length; i++) {
    if (products[i] && products[i].id === id) {
      products.splice(i, 1);
      break;
    }
  }
  localStorage.setItem("productsList", JSON.stringify(products));
  displayproducts(products);
}


function fillUpdateInputs(index) {
  temp = index;
  ProductNameInput.value = products[index].name;
  ProductPriceInput.value = products[index].price;
  ProductCategoryInput.value = products[index].category;
  ProductDescriptionInput.value = products[index].description;

  addBtn.classList.add("d-none");
  UpdateBtn.classList.replace("d-none", "d-block");
}


function Updateproduct() {
  products[temp].name = ProductNameInput.value.trim();
  products[temp].price = ProductPriceInput.value;
  products[temp].category = ProductCategoryInput.value;
  products[temp].description = ProductDescriptionInput.value;
  products[temp].image = ProductImageInput.files[0]?.name || products[temp].image;

  localStorage.setItem("productsList", JSON.stringify(products));
  displayproducts(products);

  addBtn.classList.replace("d-none", "d-block");
  UpdateBtn.classList.replace("d-block", "d-none");
  clearForm();
}


function clearForm() {
  ProductNameInput.value = '';
  ProductPriceInput.value = '';
  ProductCategoryInput.value = '';
  ProductDescriptionInput.value = '';
  ProductImageInput.value = '';

  for (let key in regex) {
    regex[key].isValid = false;
  }

  document.querySelectorAll(".is-valid, .is-invalid").forEach(el => {
    el.classList.remove("is-valid", "is-invalid");
  });

  toggleAddBtn();
}


function searchproducts(term) {
  if (term.trim() === "") {
    displayproducts(products);
    return;
  }

  var searchItems = [];
  for (var i = 0; i < products.length; i++) {
    if (products[i].name.toLowerCase().includes(term.toLowerCase())) {
      products[i].newName = products[i].name.replace(
        new RegExp(term, "gi"),
        (match) => `<span class="text-danger fw-bold">${match}</span>`
      );
      searchItems.push(products[i]);
    }
  }
  displayproducts(searchItems);
}
