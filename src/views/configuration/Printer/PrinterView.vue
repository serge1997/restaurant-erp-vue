<template>
    <PageTemplate
        title="Configuraçao de impressoras"
        newBtnLabel="Nova impressora"
    >
        <DataTableTemplate
            :data="data"
            :columns="columns"
            :service="service"
            :paginate="paginate"
            @processDataEdit="setDataEdit"
        >
            <template #tag-header>
                Status
            </template>
            <template #tag-content="{ flag }">
                <span :class="`badge ${flag.is_active ? 'b-active' : 'b-inactive' }`"> {{ flag.is_active ? 'Ativa':'Inativa' }}</span>
            </template>
        </DataTableTemplate>
        <Form
            ref="form"
            @submitted="onSubmitted"
        />
    </PageTemplate>
</template>

<script src="./script.ts"></script>
