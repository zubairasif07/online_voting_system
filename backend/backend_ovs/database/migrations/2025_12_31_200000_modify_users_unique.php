<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('users', function (Blueprint $table) {
            // drop existing unique on cnic if exists
            $sm = Schema::getConnection()->getDoctrineSchemaManager();
            $indexes = array_map(fn($i) => $i->getName(), $sm->listTableIndexes('users'));
            if (in_array('users_cnic_unique', $indexes)) {
                $table->dropUnique('users_cnic_unique');
            }

            // create composite unique on cnic + role to allow same cnic for different roles
            $table->unique(['cnic', 'role'], 'users_cnic_role_unique');
        });
    }

    public function down()
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique('users_cnic_role_unique');
            $table->unique('cnic', 'users_cnic_unique');
        });
    }
};
