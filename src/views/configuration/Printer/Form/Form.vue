<template>
    <FormTemplate
        :itemId="form.id"
        :title="getTitle()"
        @on-clear-form="onClearForm"
        @submitData="onSubmit"
        :isDisableSaveBtn="isDisableSaveBtn"
    >
        <div class="w-100">
            <div class="col-md-12 mb-2">
                <Input
                    v-model="form.name"
                    placeholder="Digite o nome da impressora"
                    @blur="v.form.name.$touch()"
                    :error="v.form.name.$error ? v.form.name.$errors[0]?.$message : ''"
                >
                    <template #label>
                        Nome <span class="text-danger">*</span>
                    </template>
                </Input>
            </div>
            <div class="row mb-2">
                <div class="col-md-6">
                    <Select
                        v-model="form.sector"
                        :options="sectorOptions"
                        placeholder="Selecione o setor"
                        @hide="v.form.sector.$touch()"
                        :error="v.form.sector.$error ? v.form.sector.$errors[0]?.$message : ''"
                    >
                        <template #label>
                            Setor <span class="text-danger">*</span>
                        </template>
                    </Select>
                </div>
                <div class="col-md-6">
                    <Select
                        v-model="form.connection_type"
                        :options="connectionTypeOptions"
                        placeholder="Selecione o tipo de conexao"
                        @change="onChangeConnectionType"
                        @hide="v.form.connection_type.$touch()"
                        :error="v.form.connection_type.$error ? v.form.connection_type.$errors[0]?.$message : ''"
                    >
                        <template #label>
                            Tipo de conexao <span class="text-danger">*</span>
                        </template>
                    </Select>
                </div>
            </div>
            <Transition mode="out-in" appear>
                <div class="row mb-2" v-if="isNetworkConnection">
                    <div class="col-md-8">
                        <Input
                            v-model="form.ip_address"
                            placeholder="Ex: 192.168.0.50"
                            @blur="v.form.ip_address.$touch()"
                            :error="v.form.ip_address.$error ? v.form.ip_address.$errors[0]?.$message : ''"
                        >
                            <template #label>
                                Endereço IP <span class="text-danger">*</span>
                            </template>
                        </Input>
                    </div>
                    <div class="col-md-4 d-flex flex-column">
                        <label>Porta <span class="text-danger">*</span></label>
                        <InputNumber
                            v-model="form.port"
                            placeholder="9100"
                            :useGrouping="false"
                            @blur="v.form.port.$touch()"
                        />
                        <small class="text-danger px-1 s-sm" v-if="v.form.port.$error">{{ v.form.port.$errors[0]?.$message }}</small>
                    </div>
                </div>
                <div class="row mb-2" v-else-if="isUsbConnection">
                    <div class="col-md-12">
                        <Input
                            v-model="form.os_printer_name"
                            placeholder="Nome exato da impressora instalada no sistema"
                            @blur="v.form.os_printer_name.$touch()"
                            :error="v.form.os_printer_name.$error ? v.form.os_printer_name.$errors[0]?.$message : ''"
                        >
                            <template #label>
                                Nome da impressora no sistema <span class="text-danger">*</span>
                            </template>
                        </Input>
                    </div>
                </div>
            </Transition>
            <div class="mt-2">
                <Switch
                    v-model="form.is_active"
                />
            </div>
        </div>
    </FormTemplate>
</template>
<script src="./script.ts" lang="ts"></script>
