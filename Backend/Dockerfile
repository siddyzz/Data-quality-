
FROM public.ecr.aws/lambda/nodejs:18

WORKDIR ${LAMBDA_TASK_ROOT}

COPY package*.json ./

RUN npm ci --only=production

COPY . .

RUN npm install

RUN npm run build

CMD ["dist/lambda.handler"]
