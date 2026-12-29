# basic-rag

-- DENSE RETRIEVAL

1. create out knowledge-base
2. document loading
3. chunking
4. create embeddings
5. store these embeddings in our vector DB
6. Create query
7. Create Embedding of the query
8. Retrieve relevant chunks from our vector DB
9. Pass the chunks to the llm model

-- SPARSE RETRIEVAL

1. load the docs
2. chunk the docs
3. do tokenization
4. Create Inverted Indexes
5. get term frequence and IDF
6. calculate length Norm
7. calculte the BM25 score for each chunk
8. return top k chunks based on BM25 score
