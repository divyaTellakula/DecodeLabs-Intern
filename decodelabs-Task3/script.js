const form = document.getElementById("skillForm");
const skillsDiv = document.getElementById("skills");

let editId = null;

loadSkills();

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const data = {
        name: name.value,
        skill: skill.value,
        level: level.value
    };

    if(editId){
        await fetch("/skills/" + editId,{
            method:"PUT",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(data)
        });

        editId=null;
    }
    else{
        await fetch("/skills",{
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(data)
        });
    }

    form.reset();
    loadSkills();
});

async function loadSkills(){

    const res=await fetch("/skills");
    const data=await res.json();

    skillsDiv.innerHTML="";

    data.forEach(skill=>{

        skillsDiv.innerHTML+=`
        <div class="card">
            <h3>${skill.name}</h3>
            <p><b>Skill:</b> ${skill.skill}</p>
            <p><b>Level:</b> ${skill.level}</p>

            <button class="edit" onclick="editSkill('${skill._id}','${skill.name}','${skill.skill}','${skill.level}')">Edit</button>

            <button class="delete" onclick="deleteSkill('${skill._id}')">Delete</button>
        </div>
        `;
    });

}

function editSkill(id,n,s,l){

    editId=id;

    document.getElementById("name").value=n;
    document.getElementById("skill").value=s;
    document.getElementById("level").value=l;
}

async function deleteSkill(id){

    await fetch("/skills/"+id,{
        method:"DELETE"
    });

    loadSkills();
}