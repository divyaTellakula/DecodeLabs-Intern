const API = "http://localhost:5000/api/students";

const form = document.getElementById("studentForm");
const table = document.getElementById("studentTable");

async function loadStudents(){

    const res = await fetch(API);

    const students = await res.json();

    table.innerHTML = "";

    students.forEach(student=>{

        table.innerHTML += `
        <tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.age}</td>
            <td>${student.course}</td>
            <td>
                <button class="edit" onclick="editStudent(${student.id},'${student.name}',${student.age},'${student.course}')">
                    Edit
                </button>

                <button class="delete" onclick="deleteStudent(${student.id})">
                    Delete
                </button>
            </td>
        </tr>
        `;

    });

}

form.addEventListener("submit", async function(e){

    e.preventDefault();

    const id=document.getElementById("studentId").value;

    const student={
        name:document.getElementById("name").value,
        age:Number(document.getElementById("age").value),
        course:document.getElementById("course").value
    };

    if(id){

        await fetch(API+"/"+id,{
            method:"PUT",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(student)
        });

    }else{

        await fetch(API,{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(student)
        });

    }

    form.reset();

    document.getElementById("studentId").value="";

    loadStudents();

});

function editStudent(id,name,age,course){

    document.getElementById("studentId").value=id;

    document.getElementById("name").value=name;

    document.getElementById("age").value=age;

    document.getElementById("course").value=course;

}

async function deleteStudent(id){

    if(confirm("Delete Student?")){

        await fetch(API+"/"+id,{
            method:"DELETE"
        });

        loadStudents();

    }

}

loadStudents();