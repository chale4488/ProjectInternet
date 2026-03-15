const express = require('express');
const bodyParser = require('body-parser');
const app = express();
const mysql = require('mysql2/promise')
const port = 8000;
const cor = require('cors');

app.use(bodyParser.json());
app.use(cor());

let user = [];
let counter = 1;
let conn = null;

const initDBConection = async () =>{
    conn = await mysql.createConnection({
        host:'localhost',
        user:'root',
        password:'root',
        database:'webdb',
        port:8820
    })
}
const validateData = (userData)=>{
    let error = [];
    if(!userData.First_name){
        error.push('กรุณากรอกชื่อ')
    }if(!userData.Last_name){
        error.push('กรุณากรอกนามสกุล');
    }if(!userData.Phone_number){
        error.push('กรุณากรอกเบอร์โทรศัพท์')
    }if(!userData.Table_number){
        error.push('กรุณาระบุโต๊ะ')
    }
    return error
}

app.get('/users', async(req,res)=>{
    const result = await conn.query('SELECT * FROM User');
    res.json(result[0]);
})

app.get('/users/:id',async(req,res)=>{
    try{
        let id = req.params.id;
        const [result] = await conn.query(
            `SELECT 
                u.User_id,
                u.First_name,
                u.Last_name,
                u.Phone_number,
                r.Reservation_id,
                r.Reserve_date,
                r.Reserve_time,
                r.Status
            FROM User u
            LEFT JOIN Reservations r ON u.User_id = r.User_id
            WHERE u.User_id = ?`,
            [id]
        );
        if(result.length === 0 ){
            return res.status(404).json({message:'ไม่พบผู้ใช้'})
        }
        res.json({ data: result });
    }catch (error){
        console.error('Error detail:', error);
        res.status(500).json({ message: error.message || 'Internal Server Error' });
    }
    
})



app.post('/users', async (req, res) => {
    let userData = req.body; // ประกาศไว้ข้างนอก try หรือใช้ req.body โดยตรงใน catch
    
    try {

        const error = validateData(userData);
        if (error.length > 0) {
            return res.status(400).json({
                message: 'กรอกข้อมูลไม่ครบถ้วน',
                error: error
            });
        }

        const { First_name, Last_name, Phone_number, Table_number ,Reserve_time, Reserve_date} = userData; 
        const [Start_time,End_time] = Reserve_time.split('-');
        const Start_DateTime = `${Reserve_date} ${Start_time}:00`;
        const End_DateTime = `${Reserve_date} ${End_time}:00`;

        // 1. บันทึกข้อมูลผู้ใช้
        const [userResult] = await conn.query(
            'INSERT INTO User (First_name, Last_name, Phone_number) VALUES (?, ?, ?)',
            [First_name, Last_name, Phone_number]
        );
        const newUserId = userResult.insertId;

        // 2. ตรวจสอบหมายเลขโต๊ะ
        const [tables] = await conn.query(
            'SELECT Table_ID FROM `Table Detail` WHERE Table_Number = ?', 
            [Table_number]
        );

        if (tables.length === 0) {
            return res.status(404).json({
                message: 'ไม่พบหมายเลขโต๊ะที่ระบุ'
            });
        }
        const tableId = tables[0].Table_ID;

        // 3. บันทึกการจอง
        const [reservationResult] = await conn.query(
            'INSERT INTO Reservations (User_id, Table_id, Status, Reserve_date, Reserve_time) VALUES (?, ?, ?, ?, ?)',
            [newUserId, tableId, 'รอดำเนินการ', Reserve_date, Reserve_time]
        );
        const reservationId = reservationResult.insertId;
        await conn.query(
            'INSERT INTO Table_Status (Table_id, Start_time, End_time, Status) VALUES (?, ?, ?, ?)',
            [tableId, Start_DateTime, End_DateTime, 'โต๊ะไม่ว่าง']
        );

        console.log('Results:', reservationResult);
        res.json({
            message: 'User created and reservation successful',
            data: reservationResult
        });
        
    } catch(error) {
        console.error('Error detail:', error); 
        res.status(500).json({
            message: error.message || 'Internal Server Error'
        });
    }
});




app.listen(port,async()=>{
    await initDBConection();
    console.log(`Server is running at:${port}`);
});

