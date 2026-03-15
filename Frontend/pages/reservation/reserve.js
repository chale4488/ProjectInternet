const BASE_URL = 'http://localhost:8000'

let selectedTime = null;
let btnTime = document.querySelectorAll('.time-btn');
const displayTime = document.getElementById('displayTime');
btnTime.forEach(button => {
    button.addEventListener('click',function(){

        btnTime.forEach(btn => btn.classList.remove('active'));    
        this.classList.add('active');   

        selectedTime = this.innerText;
        displayTime.innerText = selectedTime;
        displayTime.style.color = 'blue';
    });
});



let tableBtn = document.querySelectorAll('.zone_btn');
const displayZone = document.getElementById('selected-table-text');
tableBtn.forEach(button => {
    button.addEventListener('click',function(){
        const tableName = this.innerText;

        displayZone.innerText = tableName;
        tableBtn.forEach(btn => btn.classList.remove('active'));
        this.classList.add('active');
    });
});

const validateData = (userData)=>{
    let error = [];
    if(!userData.First_name){
        error.push('กรุณากรอกชื่อ')
    }if(!userData.Last_name){
        error.push('กรุณากรอกนามสกุล');
    }if(!userData.Phone_number){
        error.push('กรุณากรอกเบอร์โทรศัพท์')
    }return error;
}
const submitData = async () => {
    let firstnameDOM = document.querySelector('input[name="First_name"]');
    let lastnameDOM = document.querySelector('input[name="Last_name"]');
    let phonenumberDOM = document.querySelector('input[name="Phone_number"]');
    let dateDOM = document.querySelector('input[type="date"]');
    try{
        let userData = {
            First_name:firstnameDOM.value,
            Last_name:lastnameDOM.value,
            Phone_number:phonenumberDOM.value,
        }

        let error = validateData(userData) || [];
        if (error.length > 0){
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
            return;
        }

        const selectedTable = displayZone.innerText;
        if(selectedTable === 'ยังไม่ได้เลือก' || !selectedTable){
            alert('กรุณาเลือกโต๊ะก่อนจอง');
            return;
        }
        
        if(!selectedTime){
            alert('กรุณากรอกเวลา');
            return;
        }
        
        userData.Table_number = selectedTable;
        userData.Reserve_time = selectedTime;   
        userData.Reserve_date = dateDOM.value;
        

        const response = await axios.post(`${BASE_URL}/users`,userData);
        console.log('response',response.data);
    }catch (error){
        console.error('Error fetching Data: ',error);
    }
}



