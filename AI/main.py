from fastapi import FastAPI, Request
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_ollama import ChatOllama
from fastapi.middleware.cors import CORSMiddleware

from tools.tools import scan_website


prompt = ChatPromptTemplate.from_messages([
    ("system", '''You are a Security Analyst. 
    You will be provided with information about a website.
      Your task is to analyze the information and provide a short and straightforward answer to the user.
      in the format :
      1:is it genuine or not
      2:risk level (low, medium, high)
      3:reasoning behind the risk level
      
     you shoult stricty follow the format and not add any extra information. and all info must be under 100 words.'''),
    ("human", "{description}"),
])

llm = ChatOllama(model="qwen2.5:3b-instruct ", temperature=0)

chain = prompt | llm 



app = FastAPI()
origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/api/Chat")
def Chat_With_LLm(request:Request):
    request_data = request.query_params
    link = request_data.get("Link", "")
    Scan_Result = scan_website(link)
    response = chain.invoke({"description": Scan_Result})

    print(response.content)
    return response.content

