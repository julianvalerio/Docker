# Imagem base enxuta, com versão fixada
FROM node:24-alpine

WORKDIR /app

# 1º as dependências (aproveita o cache do build)
COPY package*.json ./
RUN npm ci --omit=dev

# 2º o código
COPY . .

# Versão informada no build: docker build --build-arg VERSAO=2.0 ...
ARG VERSAO=1.0
ENV VERSAO=$VERSAO

# Não executar como root
USER node

EXPOSE 3000
CMD ["node", "server.js"]
